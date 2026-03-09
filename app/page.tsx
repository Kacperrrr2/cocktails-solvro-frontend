'use client';
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group"
import {Search} from "lucide-react"
import {useState, useRef, useEffect} from "react"
import {useInfiniteQuery} from "@tanstack/react-query"
import {Card, CardContent} from "@/components/ui/card"
import {Button} from "@/components/ui/button";
import {useRouter} from "next/navigation"
import {useAtom} from "jotai"
import {favoritesAtom} from "@/store/favoritesAtom"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

type Cocktail = {
    id: number
    name: string
    category: string
    glass: string
    instructions: string
    imageUrl: string
    alcoholic: boolean
    createdAt: string
    updatedAt: string
}

async function fetchCocktails({pageParam = 1}) {
    const res = await fetch(
        `https://cocktails.solvro.pl/api/v1/cocktails?page=${pageParam}`
    )
    if (!res.ok) throw new Error("Błąd pobierania")

    return res.json()
}

export default function Home() {
    const [favorites, setFavorites] = useAtom(favoritesAtom)

    const toggleFavorite = (id: number) => {
        setFavorites((prev) => {
            if (prev.includes(id)) {
                return prev.filter(f => f !== id)
            } else {
                return [...prev, id]
            }
        })
        console.log(id)
    }
    const [query, setQuery] = useState("")
    const [showAlcoholic, setShowAlcoholic] = useState(true)
    const [showNonAlcoholic, setShowNonAlcoholic] = useState(true)
    const [showFavorites, setShowFavorites] = useState(false)
    const [glassFilter, setGlassFilter] = useState("all")
    const [categoryFilter, setCategoryFilter] = useState("all")

    const loaderRef = useRef<HTMLDivElement | null>(null)

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ["cocktails"],
        queryFn: fetchCocktails,
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            const currentPage = lastPage.meta.currentPage
            const last = lastPage.meta.lastPage
            return currentPage < last ? currentPage + 1 : undefined
        },
    })

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0].isIntersecting && hasNextPage) {
                    fetchNextPage()
                }
            },
            {threshold: 1}
        )

        if (loaderRef.current) {
            observer.observe(loaderRef.current)
        }

        return () => observer.disconnect()
    }, [fetchNextPage, hasNextPage])

    const cocktails =
        data?.pages.flatMap((page) => page.data) ?? []

    const filtered = cocktails
        .filter((c: Cocktail) => {
            const matchesQuery = c.name
                .toLowerCase()
                .includes(query.toLowerCase())

            const matchesAlcohol =
                (showAlcoholic && c.alcoholic) ||
                (showNonAlcoholic && !c.alcoholic)

            const matchesGlass =
                glassFilter === "all" || c.glass === glassFilter

            const matchesCategory =
                categoryFilter === "all" || c.category === categoryFilter

            const matchesFavorites =
                !showFavorites || favorites.includes(c.id)

            return (
                matchesQuery &&
                matchesAlcohol &&
                matchesGlass &&
                matchesCategory &&
                matchesFavorites
            )
        })
        .sort((a, b) => {
            const aFav = favorites.includes(a.id)
            const bFav = favorites.includes(b.id)

            if (aFav === bFav) return 0
            return aFav ? -1 : 1
        })
    const router = useRouter()
    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 p-6">

            <div className="sticky top-4 z-50 backdrop-blur-md bg-white/80 border rounded-xl shadow-sm p-4 mb-8">

                <div className="flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">

                    <InputGroup className="max-w-lg w-full">
                        <InputGroupInput
                            placeholder="Search cocktails..."
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                        />
                        <InputGroupAddon>
                            <Search className="w-4 h-4 text-gray-500"/>
                        </InputGroupAddon>

                    </InputGroup>

                    {/* FILTERS */}
                    <div className="flex flex-col gap-3 w-full sm:flex-row sm:flex-wrap sm:items-center">

                        <Button
                            className="w-full sm:w-auto"
                            variant={showFavorites ? "default" : "outline"}
                            onClick={() => setShowFavorites(!showFavorites)}
                        >
                            ❤️ Favorites
                        </Button>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <Button
                                className="flex-1 sm:flex-none"
                                variant={showAlcoholic ? "default" : "outline"}
                                onClick={() => setShowAlcoholic(!showAlcoholic)}
                            >
                                Alcoholic
                            </Button>

                            <Button
                                className="flex-1 sm:flex-none"
                                variant={showNonAlcoholic ? "default" : "outline"}
                                onClick={() => setShowNonAlcoholic(!showNonAlcoholic)}
                            >
                                Non Alcoholic
                            </Button>
                        </div>

                        <Select value={glassFilter} onValueChange={setGlassFilter}>
                            <SelectTrigger className="w-full sm:w-[170px]">
                                <SelectValue placeholder="Glass"/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All glasses</SelectItem>
                                {Array.from(new Set(cocktails.map(c => c.glass))).map(glass => (
                                    <SelectItem key={glass} value={glass}>
                                        {glass}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                            <SelectTrigger className="w-full sm:w-[170px]">
                                <SelectValue placeholder="Category"/>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All categories</SelectItem>
                                {Array.from(new Set(cocktails.map(c => c.category))).map(cat => (
                                    <SelectItem key={cat} value={cat}>
                                        {cat}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                    </div>

                </div>
            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filtered.map((c: Cocktail) => (

                    <Card
                        onClick={e => {
                            router.push(`/cocktails/${c.id}`)
                        }}
                        key={c.id}
                        className="group relative overflow-hidden rounded-2xl border border-gray-200
                    hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
                    >
                        <CardContent className="p-5 flex flex-col items-center text-center gap-4">
                            {/* Image */}
                            <div className="w-28 h-28 rounded-xl overflow-hidden shadow-md">
                                <img
                                    src={c.imageUrl}
                                    alt={c.name}
                                    className="w-full h-full object-cover
                                group-hover:scale-110 transition duration-500"
                                />
                            </div>

                            {/* Text */}
                            <div>
                                <h3 className="text-lg font-bold text-gray-800">
                                    {c.name}
                                </h3>
                                <p className="text-sm text-gray-500">
                                    {c.category}
                                </p>
                            </div>

                            {/* Badge */}
                            <span
                                className={`px-4 py-1.5 text-xs font-semibold rounded-full 
                            transition ${
                                    c.alcoholic
                                        ? "bg-red-100 text-red-600"
                                        : "bg-green-100 text-green-600"
                                }`}
                            >
                            {c.alcoholic ? "Alcoholic" : "Non-alcoholic"}
                        </span>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation()
                                    toggleFavorite(c.id)
                                }}
                                className="absolute z-40 hover:cursor-pointer top-3 right-3 text-xl"
                            >
                                {favorites.includes(c.id) ? "❤️" : "🤍"}
                            </button>
                        </CardContent>

                        {/* Hover overlay glow */}
                        <div
                            className="absolute inset-0 bg-gradient-to-t from-white/0 to-white/20 opacity-0 group-hover:opacity-100 transition"/>
                    </Card>
                ))}
            </div>

            {/* Loader */}
            <div
                ref={loaderRef}
                className="h-24 flex items-center justify-center text-gray-500"
            >
                {isFetchingNextPage && (
                    <div className="flex items-center gap-2">
                        <div
                            className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"/>
                        Loading more...
                    </div>
                )}
            </div>
        </div>
    )
}
