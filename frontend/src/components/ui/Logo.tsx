
import { TrainFront } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo() {
  return (
    <Link
      to="/"
      aria-label="FogSense AI Home"
      className="inline-flex items-center gap-3"
    >
      <div className="flex h-11 w-11 shrink-0
        items-center justify-center rounded-xl
        bg-cyan-500 text-slate-950
        shadow-lg shadow-cyan-500/20"
      >
        <TrainFront size={25} />
      </div>

      <div className="text-left">
        <div className="text-xl font-bold tracking-tight">
          FogSense <span className="text-cyan-500">AI</span>
        </div>

        <div className="text-[10px] uppercase
          tracking-widest text-slate-400"
        >
          Railway Intelligence
        </div>
      </div>
    </Link>
  )
}
