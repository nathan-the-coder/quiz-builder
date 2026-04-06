import { ArrowRightOnRectangleIcon } from "@heroicons/react/20/solid";

interface HeaderProps {
    displayName: string | undefined;
    onSignOut: () => void;
}

export default function Header({ displayName, onSignOut }: HeaderProps) {
    return (
        <header className="bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg overflow-hidden bg-slate-100">
                        <img src="/src/assets/logo.png" alt="Quiz Builder" className="w-full h-full object-cover" />
                    </div>
                    <h1 className="text-lg font-semibold text-slate-800">Quiz Builder</h1>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-slate-600">{displayName}</span>
                    <button
                        onClick={onSignOut}
                        className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-800"
                    >
                        <ArrowRightOnRectangleIcon className="w-4 h-4" />
                        Sign Out
                    </button>
                </div>
            </div>
        </header>
    );
}