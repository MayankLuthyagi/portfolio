"use client";

import { useState } from "react";
import LoginModal from "../app/components/LoginModal";
import ProviderStats from "../app/components/ProviderStats";
import SideMenu from "../app/components/SideMenu";
export default function Home() {
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#131111] font-sans">
            <div className="absolute top-2 right-2 z-30">
                <SideMenu onLoginClick={() => setIsLoginModalOpen(true)} />
            </div>

            {/* Login Modal */}
            <LoginModal
                isOpen={isLoginModalOpen}
                onClose={() => setIsLoginModalOpen(false)}
            />
            {/* Provider Statistics Section */}
            <section className="max-w-7xl mx-auto px-4 pt-12 pb-4">
                <ProviderStats />
            </section>
        </div>
    );
}
