'use client'

import { useAtom } from "jotai"
import { favoritesAtom } from "@/store/favoritesAtom"

export default function FavoriteButton({ id }: { id: number }) {
    const [favorites, setFavorites] = useAtom(favoritesAtom)

    const toggleFavorite = () => {
        if (favorites.includes(id)) {
            setFavorites(favorites.filter(f => f !== id))
        } else {
            setFavorites([...favorites, id])
        }
    }

    const isFavorite = favorites.includes(id)

    return (
        <button
            onClick={toggleFavorite}
            className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-semibold hover:opacity-90 transition"
        >
            {isFavorite ? "❤️ Remove from favorites" : "🤍 Add to favorites"}
        </button>
    )
}