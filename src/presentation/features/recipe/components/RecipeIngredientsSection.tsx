"use client";

import { useState } from "react";
import { GripVertical, Plus } from "lucide-react";
import type { IngredientUI } from "./recipe-create-types";
import { Button } from "@/presentation/shared/components/ui/button";
import { Input } from "@/presentation/shared/components/ui/input";
import { cn } from "@/presentation/shared/utils/cn";

type Props = {
    ingredients: IngredientUI[];
    onIngredientsChange: React.Dispatch<React.SetStateAction<IngredientUI[]>>;
    onAddIngredient: () => void;
    onRemoveIngredient: (id: string) => void;
};

export function RecipeIngredientsSection({
    ingredients,
    onIngredientsChange,
    onAddIngredient,
    onRemoveIngredient,
}: Props) {
    const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

    const handleDragStart = (e: React.DragEvent, index: number) => {
        setDraggedIndex(index);
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", String(index));
    };
    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };
    const handleDrop = (e: React.DragEvent, dropIndex: number) => {
        e.preventDefault();
        if (draggedIndex === null || draggedIndex === dropIndex) {
            setDraggedIndex(null);
            return;
        }
        onIngredientsChange((prev) => {
            const next = [...prev];
            const [draggedItem] = next.splice(draggedIndex, 1);
            next.splice(dropIndex, 0, draggedItem);
            return next.map((ing, idx) => ({ ...ing, order: idx }));
        });
        setDraggedIndex(null);
    };
    const handleDragEnd = () => setDraggedIndex(null);

    return (
        <section className="space-y-3">
            <h2 className="text-xl font-black text-stone-900">材料</h2>
            <div className="space-y-2">
                {ingredients.map((ing, index) => (
                    <div
                        key={ing.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, index)}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, index)}
                        onDragEnd={handleDragEnd}
                        className={cn(
                            "space-y-3 rounded-[2rem] border border-stone-200 bg-white p-4",
                            draggedIndex === index && "border-emerald-600 opacity-80"
                        )}
                    >
                        <div className="flex items-center justify-between">
                            <div className="cursor-move text-stone-400">
                                <GripVertical className="size-5" />
                            </div>
                            {ingredients.length > 1 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => onRemoveIngredient(ing.id)}
                                    className="text-stone-500 hover:text-rose-600"
                                >
                                    削除
                                </Button>
                            )}
                        </div>
                        <div className="space-y-3">
                            <Input
                                value={ing.name}
                                onChange={(e) =>
                                    onIngredientsChange((prev) =>
                                        prev.map((v) => (v.id === ing.id ? { ...v, name: e.target.value } : v))
                                    )
                                }
                                placeholder="材料名"
                                aria-label="材料名"
                                className="h-12"
                            />
                            <div className="grid grid-cols-2 gap-3">
                                <Input
                                    value={ing.quantity}
                                    onChange={(e) =>
                                        onIngredientsChange((prev) =>
                                            prev.map((v) => (v.id === ing.id ? { ...v, quantity: e.target.value } : v))
                                        )
                                    }
                                    placeholder="数量"
                                    aria-label="数量"
                                    className="h-12"
                                />
                                <Input
                                    value={ing.unit}
                                    onChange={(e) =>
                                        onIngredientsChange((prev) =>
                                            prev.map((v) => (v.id === ing.id ? { ...v, unit: e.target.value } : v))
                                        )
                                    }
                                    placeholder="単位"
                                    aria-label="単位"
                                    className="h-12"
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <Button type="button" variant="outline" className="h-14 w-full rounded-full border-emerald-200 text-emerald-800" onClick={onAddIngredient}>
                <Plus className="size-4" /> 材料を追加
            </Button>
            <p className="text-xs text-muted-foreground">ドラッグ&ドロップで順番を入れ替えられます</p>
        </section>
    );
}
