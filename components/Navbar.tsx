"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";

import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuList,
    NavigationMenuLink,
    navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();

    const isHome = pathname === "/";

    return (
        <nav className="top-0 z-50 bg-white border-b">
            <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">

                <Link href="/" className="flex items-center gap-3">
                    <Image
                        src="/images/logo.png"
                        alt="Logo"
                        width={40}
                        height={40}
                    />
                    <span className="font-bold text-lg">KN SOLVRO</span>
                </Link>

                <NavigationMenu>
                    <NavigationMenuList className="flex items-center gap-2">

                        <NavigationMenuItem>
                            {isHome ? (
                                <NavigationMenuLink
                                    asChild
                                    className={navigationMenuTriggerStyle()}
                                >
                                    <Link href="/">Home</Link>
                                </NavigationMenuLink>
                            ) : (
                                <button
                                    onClick={() => router.back()}
                                    className={navigationMenuTriggerStyle()}
                                >
                                    Back
                                </button>
                            )}
                        </NavigationMenuItem>

                    </NavigationMenuList>
                </NavigationMenu>

            </div>
        </nav>
    );
}