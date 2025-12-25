import { SignUp } from "@clerk/nextjs";

/**
 * Sign Up Page
 * Clerk handles all authentication logic
 */
export default function SignUpPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-purple-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4">
            <div className="w-full max-w-md">
                <div className="mb-8 text-center animate-slide-in-from-top">
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                        Job Magnet
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Create your account and start tracking applications.
                    </p>
                </div>

                <div className="animate-scale-in">
                    <SignUp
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
