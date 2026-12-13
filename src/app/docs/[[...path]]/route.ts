import fs from "node:fs/promises";
import { NextResponse, type NextRequest } from "next/server";
import { canReadDeveloperDocs } from "@/infrastructure/docs/developer-access";
import {
    DOCS_DIST_DIR,
    contentTypeFor,
    docsDistReady,
    resolveDocsFile,
} from "@/infrastructure/docs/developer-docs-files";
import { createClient } from "@/infrastructure/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * ドキュメント本文を出さない応答を作る。
 * 未ログインで HTML を求めたときだけ、ログイン画面へ戻す。
 *
 * @param request 届いたリクエスト
 * @param hasUser ログイン済みか
 * @returns ログインへ戻すか、本文のない 404
 */
function deny(request: NextRequest, hasUser: boolean): NextResponse {
    const accept = request.headers.get("accept") ?? "";
    if (!hasUser && accept.includes("text/html")) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/login";
        loginUrl.search = "";
        loginUrl.searchParams.set("redirectTo", request.nextUrl.pathname);
        return NextResponse.redirect(loginUrl);
    }

    const body = accept.includes("text/html")
        ? "ページが見つかりません。"
        : null;
    return new NextResponse(body, {
        status: 404,
        headers: {
            ...(body ? { "Content-Type": "text/plain; charset=utf-8" } : {}),
            "Cache-Control": "private, no-store",
            "X-Robots-Tag": "noindex",
        },
    });
}

/**
 * 開発者にだけ、VitePress の成果物を返す。
 *
 * @param request 届いたリクエスト
 * @param context /docs より後ろのパス
 * @returns ファイル、または本文を含まない拒否
 */
async function serve(
    request: NextRequest,
    context: { params: Promise<{ path?: string[] }> },
): Promise<NextResponse> {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!canReadDeveloperDocs(user?.id, process.env.DEVELOPER_USER_ID)) {
        return deny(request, Boolean(user));
    }

    if (!docsDistReady(DOCS_DIST_DIR)) {
        return new NextResponse(
            "ドキュメントはまだビルドされていません。",
            {
                status: 503,
                headers: {
                    "Content-Type": "text/plain; charset=utf-8",
                    "Cache-Control": "private, no-store",
                    "X-Robots-Tag": "noindex",
                },
            },
        );
    }

    const { path: segments = [] } = await context.params;
    const file = resolveDocsFile(DOCS_DIST_DIR, segments);
    const contentType = file ? contentTypeFor(file) : null;
    if (!file || !contentType) {
        return new NextResponse("ページがありません。", {
            status: 404,
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "private, no-store",
                "X-Robots-Tag": "noindex",
            },
        });
    }

    const body = await fs.readFile(file);
    const headers = {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
        "Content-Length": String(body.byteLength),
        "X-Robots-Tag": "noindex",
    };

    if (request.method === "HEAD") {
        return new NextResponse(null, { status: 200, headers });
    }

    return new NextResponse(new Uint8Array(body), { status: 200, headers });
}

/**
 * ドキュメントを取得する
 *
 * @param request 届いたリクエスト
 * @param context /docs より後ろのパス
 * @returns ファイル、または本文を含まない拒否
 */
export function GET(
    request: NextRequest,
    context: { params: Promise<{ path?: string[] }> },
): Promise<NextResponse> {
    return serve(request, context);
}

/**
 * ドキュメントのヘッダーだけを返す
 *
 * @param request 届いたリクエスト
 * @param context /docs より後ろのパス
 * @returns ヘッダー、または本文を含まない拒否
 */
export function HEAD(
    request: NextRequest,
    context: { params: Promise<{ path?: string[] }> },
): Promise<NextResponse> {
    return serve(request, context);
}
