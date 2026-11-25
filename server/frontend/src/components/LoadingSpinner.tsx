export default function LoadingSpinner() {
    return <div className="w-full h-full flex flex-col items-center justify-center">
        <div className="w-20 h-20 rounded-full border-l border-t-2 border-r border-white border-b-0 animate-spin"></div>
    </div>
}