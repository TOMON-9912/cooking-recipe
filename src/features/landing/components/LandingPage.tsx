import Image from "next/image";
import Link from "next/link";
import { Zen_Maru_Gothic } from "next/font/google";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChefHat,
  Lock,
  Search,
  Users,
} from "lucide-react";
import { GuestLoginButton } from "@/features/auth/components/guest-login-button";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

const zenMaru = Zen_Maru_Gothic({
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

const FAQS = [
  {
    question: "お金はかかりますか？",
    answer: "登録は無料です。メールアドレスとパスワードがあればすぐにはじめられます。",
  },
  {
    question: "スマホに慣れていなくても使えますか？",
    answer: "決まった欄に書いていくだけです。はじめてでも迷いにくいです。",
  },
  {
    question: "家族以外の人に見られませんか？",
    answer: "見られるのは同じ家族グループのメンバーだけです。検索結果には出ません。",
  },
  {
    question: "家族は何人まで入れますか？",
    answer: "1つの家族グループはオーナーを含めて6人までです。",
  },
  {
    question: "登録しないで試せますか？",
    answer:
      "ゲストでレシピの登録や検索を試せます。ゲストのデータはしばらくすると消えます。家族の招待は登録してから使えます。",
  },
] as const;

type CheckTone = "emerald" | "amber" | "rose";

const checkToneClass: Record<CheckTone, string> = {
  emerald: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-700",
  rose: "bg-rose-100 text-rose-600",
};

/**
 * チェック付きの短い一文。
 *
 * @param props.children 表示する文言
 * @param props.tone チェック印の色
 * @returns リスト項目
 */
function CheckItem({ children, tone }: { children: string; tone: CheckTone }) {
  return (
    <li className="flex items-start gap-3">
      <span
        className={cn(
          "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
          checkToneClass[tone],
        )}
      >
        <Check className="h-4 w-4" strokeWidth={3} />
      </span>
      <span className="min-w-0 flex-1 leading-relaxed">{children}</span>
    </li>
  );
}

/**
 * 角を丸く切り取った写真。
 *
 * @param props.src 画像のパス
 * @param props.alt 代替テキスト
 * @param props.className 枠のクラス
 * @param props.imageClassName 画像のクラス
 * @returns 写真
 */
function FramedPhoto({
  src,
  alt,
  className,
  imageClassName,
}: {
  src: string;
  alt: string;
  className?: string;
  imageClassName?: string;
}) {
  return (
    <div className={cn("overflow-hidden border-[6px] border-white shadow-xl", className)}>
      <div className="relative h-full w-full">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 768px) 480px, 100vw"
          className={cn("object-cover", imageClassName)}
        />
      </div>
    </div>
  );
}

/**
 * 採用したランディング。大きな文字で、家族のレシピ帳を案内する。
 *
 * @returns ランディングページ全体
 */
export function LandingPage() {
  return (
    <div className={cn(zenMaru.className, "bg-amber-50/60 text-lg text-stone-700 antialiased")}>
      <header className="sticky top-0 z-50 bg-amber-50/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-8">
            <Link
              href="/"
              className="flex min-w-0 items-center gap-2 whitespace-nowrap text-lg font-black text-stone-900 sm:gap-3 sm:text-2xl"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white sm:h-11 sm:w-11">
                <ChefHat className="h-5 w-5 sm:h-6 sm:w-6" />
              </span>
              食卓手帖
            </Link>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                href="/login"
                className="inline-flex h-10 items-center whitespace-nowrap rounded-full border-2 border-stone-300 bg-white px-3 text-sm font-bold text-stone-800 transition-colors hover:border-emerald-600 hover:text-emerald-700 sm:h-12 sm:px-6 sm:text-base"
              >
                ログイン
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-10 items-center whitespace-nowrap rounded-full border-2 border-emerald-600 bg-white px-3 text-sm font-bold text-emerald-800 transition-colors hover:bg-emerald-50 sm:h-12 sm:px-6 sm:text-base"
              >
                会員登録
              </Link>
            </div>
          </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-10 sm:px-8 lg:grid-cols-2 lg:pt-16">
          <div>
            <Reveal>
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2 text-base font-bold text-amber-700 shadow-sm">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500 motion-safe:animate-ping" />
                家族の味をここに残そう
              </p>
            </Reveal>
            <Reveal delayMs={100}>
              <h1 className="mt-8 text-[2.75rem] font-black leading-[1.3] text-stone-900 sm:text-6xl">
                わが家の味
              </h1>
            </Reveal>
            <Reveal delayMs={200}>
              <p className="mt-8 text-xl leading-loose text-stone-700">
                写真と一緒に作り方を残します。いつでも同じ味で作れます。
                むずかしい操作はありません。家族だけで見られるレシピ帳です。
              </p>
            </Reveal>
            <Reveal delayMs={300}>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <Link
                  href="/signup"
                  className="group inline-flex h-16 items-center justify-center gap-3 rounded-full bg-emerald-600 px-10 text-xl font-bold text-white shadow-lg shadow-emerald-700/25 transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-700 hover:shadow-xl"
                >
                  登録する
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 transition-transform duration-300 group-hover:translate-x-1">
                    <ArrowRight className="h-5 w-5" strokeWidth={2.5} />
                  </span>
                </Link>
                <GuestLoginButton
                  showIcon={false}
                  buttonClassName="inline-flex h-16 items-center justify-center rounded-full border-2 border-emerald-600/30 bg-white px-10 text-xl font-bold text-emerald-800 transition-colors hover:border-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
                />
              </div>
            </Reveal>
            <Reveal delayMs={500}>
              <p className="mt-6 text-base text-stone-500">
                登録は1分で無料です。スマホでもパソコンでもすぐ使えます。
              </p>
            </Reveal>
          </div>

          <Reveal delayMs={200} className="relative mx-auto h-[460px] w-full max-w-lg sm:h-[540px]">
            <svg
              className="absolute -right-10 -top-6 h-40 w-40 text-amber-300 motion-safe:animate-spin-slow"
              viewBox="0 0 100 100"
              aria-hidden="true"
            >
              <defs>
                <path id="landing-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
              </defs>
              <text className="fill-current text-[11px] font-bold tracking-[0.2em]">
                <textPath href="#landing-circle">家族のレシピ帳</textPath>
              </text>
            </svg>
            <FramedPhoto
              src="/images/landing/japanese-home-table.webp"
              alt="ご飯と味噌汁、だし巻き卵が並ぶ食卓"
              className="absolute left-0 top-6 aspect-[3/4] w-[62%] rounded-t-full rounded-b-[2.5rem]"
            />
            <FramedPhoto
              src="/images/landing/family-phone-parent-child.jpg"
              alt="親子がスマホの画面を一緒に見ている"
              imageClassName="object-[100%_40%]"
              className="absolute bottom-0 right-0 aspect-square w-[52%] rounded-[2.5rem] rounded-tr-[6rem]"
            />
            <div className="absolute bottom-24 left-2 flex items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-xl motion-safe:animate-float sm:-left-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Users className="h-6 w-6" />
              </span>
              <p className="text-base font-bold text-stone-900">家族だけで共有</p>
            </div>
            <div className="absolute right-4 top-1/3 rounded-2xl bg-white px-5 py-4 shadow-xl motion-safe:animate-float-late">
              <p className="text-sm text-stone-500">調理時間</p>
              <p className="text-2xl font-black text-stone-900">
                40<span className="text-base font-bold"> 分</span>
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-white py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="text-center">
            <p className="text-base font-bold text-amber-600">こんな声が聞こえてきませんか</p>
            <h2 className="mt-4 text-3xl font-black leading-snug text-stone-900 sm:text-4xl">
              世代ごとの困りごと
            </h2>
          </Reveal>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            <Reveal>
              <figure className="rounded-[2rem] bg-amber-50 px-6 py-8 text-center">
                <Image
                  src="/images/landing/illustrations/illust-child-apron-worry.png"
                  alt=""
                  width={176}
                  height={176}
                  className="mx-auto h-44 w-auto"
                />
                <p className="mt-4 whitespace-nowrap text-xl font-bold text-stone-900">
                  実家の分量がわからない
                </p>
                <figcaption className="mt-3 text-base text-stone-500">
                  ひとり暮らしをはじめた子ども世代
                </figcaption>
              </figure>
            </Reveal>
            <Reveal delayMs={150}>
              <figure className="rounded-[2rem] bg-emerald-50 px-6 py-8 text-center">
                <Image
                  src="/images/landing/illustrations/illust-parent-apron-think.png"
                  alt=""
                  width={176}
                  height={176}
                  className="mx-auto h-44 w-auto"
                />
                <p className="mt-4 whitespace-nowrap text-xl font-bold text-stone-900">
                  定番メモが見つからない
                </p>
                <figcaption className="mt-3 text-base text-stone-500">毎日ごはんを作る親世代</figcaption>
              </figure>
            </Reveal>
            <Reveal delayMs={300}>
              <figure className="rounded-[2rem] bg-rose-50 px-6 py-8 text-center">
                <Image
                  src="/images/landing/illustrations/illust-senior-couple.png"
                  alt=""
                  width={176}
                  height={176}
                  className="mx-auto h-44 w-auto"
                />
                <p className="mt-4 whitespace-nowrap text-xl font-bold text-stone-900">
                  子や孫に残しておきたい
                </p>
                <figcaption className="mt-3 text-base text-stone-500">味を伝えたい祖父母世代</figcaption>
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-base font-bold text-emerald-700">食卓手帖でできること</p>
            <h2 className="mt-4 text-3xl font-black leading-snug text-stone-900 sm:text-4xl">使い方</h2>
          </Reveal>

          <div className="mt-20 space-y-24">
            <div className="grid items-center gap-12 md:grid-cols-2">
              <Reveal>
                <FramedPhoto
                  src="/images/landing/cooking-prep-hands.jpg"
                  alt="まな板で野菜を切る手元"
                  className="aspect-[4/3] rounded-[2.5rem] rounded-bl-[6rem]"
                />
              </Reveal>
              <Reveal delayMs={150}>
                <h3 className="flex items-center gap-4 text-3xl font-black text-stone-900">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-2xl font-black text-white">
                    1
                  </span>
                  書く
                </h3>
                <p className="mt-5 text-lg leading-relaxed text-stone-700">
                  材料と手順を決まった欄に書きます。写真も1枚つけられます。
                </p>
                <ul className="mt-6 space-y-3 text-base sm:text-lg">
                  <CheckItem tone="emerald">途中までは下書きで保存できます</CheckItem>
                  <CheckItem tone="emerald">和食や洋食のカテゴリも選べます</CheckItem>
                </ul>
              </Reveal>
            </div>

            <div className="grid items-center gap-12 md:grid-cols-2">
              <Reveal className="md:order-2">
                <div className="relative pb-6">
                  <FramedPhoto
                    src="/images/landing/pork-scallion-stirfry.webp"
                    alt="豚肉とねぎの炒めもの"
                    className="aspect-[4/3] rounded-[2.5rem] rounded-tr-[6rem]"
                  />
                  <div className="absolute bottom-0 left-4 flex items-center gap-3 rounded-full bg-white px-5 py-3 shadow-xl sm:left-10 sm:px-6 sm:py-4">
                    <Search className="h-6 w-6 shrink-0 text-stone-400" />
                    <span className="text-lg font-bold text-stone-900">豚肉</span>
                    <span className="ml-2 rounded-full bg-emerald-600 px-3 py-1 text-sm font-bold text-white">
                      3件
                    </span>
                  </div>
                </div>
              </Reveal>
              <Reveal delayMs={150} className="md:order-1">
                <h3 className="flex items-center gap-4 text-3xl font-black text-stone-900">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-amber-500 text-2xl font-black text-white">
                    2
                  </span>
                  さがす
                </h3>
                <p className="mt-5 text-lg leading-relaxed text-stone-700">
                  料理名ですぐ見つかります。お気に入りだけに絞れます。
                </p>
                <ul className="mt-6 space-y-3 text-base sm:text-lg">
                  <CheckItem tone="amber">写真つきで一目で探せる</CheckItem>
                  <CheckItem tone="amber">台所でスマホを見ながら作れます</CheckItem>
                </ul>
              </Reveal>
            </div>

            <div className="grid items-center gap-12 md:grid-cols-2">
              <Reveal>
                <FramedPhoto
                  src="/images/landing/kitchen-recipe-tablet-woman.jpg"
                  alt="キッチンでタブレットのレシピを見ながら準備する人"
                  imageClassName="object-[center_30%]"
                  className="aspect-[4/3] rounded-[2.5rem] rounded-br-[6rem]"
                />
              </Reveal>
              <Reveal delayMs={150}>
                <h3 className="flex items-center gap-4 text-3xl font-black text-stone-900">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-500 text-2xl font-black text-white">
                    3
                  </span>
                  わけあう
                </h3>
                <p className="mt-5 text-lg leading-relaxed text-stone-700">
                  家族を招待します。承認すると同じレシピ帳が見られます。
                </p>
                <ul className="mt-6 space-y-3 text-base sm:text-lg">
                  <CheckItem tone="rose">案内はLINEでも送れます</CheckItem>
                  <CheckItem tone="rose">1つの家族グループは6人までです</CheckItem>
                </ul>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-6xl rounded-[3rem] bg-emerald-800 px-6 py-20 text-white sm:px-14">
          <Reveal className="text-center">
            <p className="text-base font-bold text-amber-300">食卓手帖なら</p>
            <h2 className="mt-4 text-3xl font-black leading-snug sm:text-4xl">3つのいいところ</h2>
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            <Reveal>
              <div className="rounded-[2rem] bg-white/10 p-8 text-center">
                <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white text-emerald-700">
                  <Lock className="h-10 w-10" strokeWidth={1.75} />
                </span>
                <p className="mt-6 whitespace-nowrap text-2xl font-black">家族だけが見られる</p>
                <p className="mt-4 text-lg leading-relaxed text-emerald-50/85">
                  <span className="block">レシピも写真も</span>
                  <span className="block">家族だけが見られます</span>
                </p>
              </div>
            </Reveal>
            <Reveal delayMs={150}>
              <div className="rounded-[2rem] bg-white/10 p-8 text-center">
                <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white text-emerald-700">
                  <BookOpen className="h-10 w-10" strokeWidth={1.75} />
                </span>
                <p className="mt-6 whitespace-nowrap text-2xl font-black">探し回らない</p>
                <p className="mt-4 text-lg leading-relaxed text-emerald-50/85">
                  <span className="block">ノートも写真も</span>
                  <span className="block">この1冊で足ります</span>
                </p>
              </div>
            </Reveal>
            <Reveal delayMs={300}>
              <div className="rounded-[2rem] bg-white/10 p-8 text-center">
                <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white text-emerald-700">
                  <Users className="h-10 w-10" strokeWidth={1.75} />
                </span>
                <p className="mt-6 whitespace-nowrap text-2xl font-black">味を手渡せる</p>
                <p className="mt-4 text-lg leading-relaxed text-emerald-50/85">
                  <span className="block">離れていても</span>
                  <span className="block">同じレシピで作れます</span>
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-24 sm:py-28">
        <div className="mx-auto max-w-3xl px-5 sm:px-8">
          <Reveal>
            <h2 className="text-center text-3xl font-black text-stone-900 sm:text-4xl">よくあるご質問</h2>
          </Reveal>
          <div className="mt-12 space-y-4">
            {FAQS.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-[1.75rem] bg-white px-7 py-6 shadow-sm transition-shadow open:shadow-lg"
              >
                <summary className="flex cursor-pointer list-none items-center gap-4 text-xl font-bold text-stone-900">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-base font-black text-white">
                    問
                  </span>
                  <span className="flex-1">{faq.question}</span>
                  <span className="text-2xl text-stone-400 transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 pl-14 text-lg leading-relaxed text-stone-700">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-24 sm:px-8">
        <Reveal>
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[3rem] bg-amber-100">
            <div className="grid items-center lg:grid-cols-2">
              <div className="px-8 py-16 sm:px-14 sm:py-20">
                <h2 className="text-3xl font-black leading-snug text-stone-900 sm:text-4xl">家族のレシピ帳</h2>
                <p className="mt-6 text-lg leading-relaxed text-stone-700">
                  書きはじめるのに特別な日はいりません。まずは1品残してみませんか。
                </p>
                <Link
                  href="/signup"
                  className="group mt-10 inline-flex h-16 items-center justify-center gap-3 rounded-full border-2 border-emerald-700 bg-white px-10 text-xl font-bold text-emerald-800 transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-50"
                >
                  登録する
                  <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2.5} />
                </Link>
              </div>
              <div className="relative h-72 lg:h-full lg:min-h-80">
                <Image
                  src="/images/landing/seasoned-rice-bowl.jpg"
                  alt="木の器に盛った炊き込みご飯"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
