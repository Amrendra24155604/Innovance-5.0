'use client'

interface Props {
    onViewChange: (view: string) => void
}

export default function CameraControlsUI({
    onViewChange
}: Props) {

    const views = [
        'front',
        'rear',
        'side',
        'top',
        'closeup'
    ]

    return (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2
                    flex gap-3 z-20">

            {views.map((view) => (

                <button
                    key={view}
                    onClick={() => onViewChange(view)}
                    className="px-5 py-3 rounded-full
                     bg-black/60 backdrop-blur-xl
                     border border-white/20
                     text-white text-sm uppercase
                     tracking-wider
                     hover:bg-white hover:text-black
                     transition-all duration-300"
                >
                    {view}
                </button>

            ))}

        </div>
    )
}