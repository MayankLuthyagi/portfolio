import Link from "next/link";

export default function NotFound() {
    return (
        <main
            style={{
                minHeight: "60vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                gap: 16,
                padding: 24,
                textAlign: "center",
            }}
        >
            <img
                src="https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExd2VrN2syOTg5bjZqdmN2d3l1N3NyajRmaHF2MzZ4d28xeXhvazdxciZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/YyKPbc5OOTSQE/giphy.gif"
                alt="404 Not Found"
                style={{ maxWidth: "320px", width: "100%", borderRadius: 8 }}
            />

            <h1 style={{ fontSize: 36, margin: 0 }}>
                404 — Page Not Found
            </h1>

            <Link href="/" style={{ color: "#9c9c9c", fontSize: 16 }}>
                Return home →
            </Link>
        </main>
    );
}
