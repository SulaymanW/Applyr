import { SignIn } from "@clerk/nextjs";

/**
 * Sign In Page
 * Clerk handles all authentication logic
 */
export default function SignInPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
            <div className="w-full max-w-md">
                <div className="mb-8 text-center animate-slide-in-from-top">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                        Job Magnet
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Welcome back! Sign in to continue your job search.
                    </p>
                </div>

                <div className="animate-scale-in">
                    <SignIn
                        appearance={{
                            elements: {
                                rootBox: "mx-auto",
                                card: "shadow-2xl",
                            },
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
