import { Card, CardContent } from "@/components/ui/card";
import FavoriteButton from "@/components/FavoriteButton"
import Image from "next/image";
type Props = {
    params: Promise<{ id: string }>
}
type IngType={
    id: number;
    name: string;
    description: string;
    alcohol: boolean;
    type: string;
    percentage:null;
    imageUrl: string;
    createdAt: string;
    updatedAt: string;
    measure: string;
}

export default async function CocktailDetails({ params }: Props) {
    const { id } = await params;

    const res = await fetch(
        `https://cocktails.solvro.pl/api/v1/cocktails/${id}`,
        { cache: "no-store" }
    );

    if (!res.ok) {
        return <div className="text-center p-10">Nie znaleziono drinka 😢</div>;
    }

    const cocktail = await res.json();
    const drink = cocktail.data;

    return (
        <div className="min-h-screen flex justify-center items-center bg-gradient-to-b from-background to-muted p-6">

            <Card className="w-full max-w-2xl overflow-hidden rounded-3xl shadow-2xl border-none">

                <div className="relative">
                    <Image
                        width={700}
                        height={700}
                        src={drink.imageUrl}
                        alt={drink.name}
                        className="w-full h-100 object-cover object-top"
                    />

                    <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/70 p-6">
                        <h1 className="text-3xl font-bold text-white">
                            {drink.name}
                        </h1>
                        <p className="text-white/80">{drink.category}</p>
                    </div>
                </div>

                <CardContent className="p-8 space-y-6">

                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-muted-foreground">Glass</p>
                            <p className="font-medium">{drink.glass}</p>
                        </div>

                        <div>
                            <p className="text-muted-foreground">Alcohol</p>
                            <p className="font-medium">
                                {drink.alcoholic ? "Alcoholic 🍸" : "Non-alcoholic 🧃"}
                            </p>
                        </div>
                    </div>

                    {drink.ingredients && drink.ingredients.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-lg">Ingredients</h3>
                            <ul className="list-disc list-inside text-muted-foreground">
                                {drink.ingredients.map((ing: IngType, i: number) => (
                                    <li key={i}>
                                        {ing.name} {ing.measure ? `— ${ing.measure}` : ""}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg">
                            How to prepare
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                            {drink.instructions}
                        </p>
                    </div>

                    <FavoriteButton id={drink.id} />

                </CardContent>
            </Card>
        </div>
    );
}