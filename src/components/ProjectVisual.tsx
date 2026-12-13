import { useState } from 'react';
import { ProjectItem } from '../data/portfolioData';

interface ProjectVisualProps {
  project: ProjectItem;
  aspectClass?: string;
}

export function ProjectVisual({
  project,
  aspectClass = 'aspect-[16/10]',
}: ProjectVisualProps) {
  const [imageFailed, setImageFailed] = useState(false);

  if (project.imageUrl && !imageFailed) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-zinc-200 dark:bg-zinc-900 ${aspectClass}`}
      >
        <img
          src={project.imageUrl}
          alt={project.imageAlt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  if (project.visualVariant === 'cli-compiler') {
    return (
      <div
        role="img"
        aria-label={project.imageAlt}
        className={`relative flex w-full items-center justify-center overflow-hidden bg-zinc-100 dark:bg-[#101014] ${aspectClass}`}
      >
        <svg
          viewBox="0 0 640 400"
          className="h-full w-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <pattern id="grid-cli" width="32" height="32" patternUnits="userSpaceOnUse">
              <path
                d="M 32 0 L 0 0 0 32"
                className="stroke-zinc-300/60 dark:stroke-zinc-800/70"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="640" height="400" fill="url(#grid-cli)" />
          <rect
            x="76"
            y="64"
            width="488"
            height="272"
            rx="12"
            className="fill-white/95 stroke-zinc-300 dark:fill-[#141419] dark:stroke-zinc-800"
            strokeWidth="1.2"
          />
          <line
            x1="76"
            y1="108"
            x2="564"
            y2="108"
            className="stroke-zinc-200 dark:stroke-zinc-800"
            strokeWidth="1"
          />
          <text
            x="104"
            y="91"
            className="fill-zinc-500 dark:fill-zinc-400"
            fontFamily="JetBrains Mono, monospace"
            fontSize="12"
          >
            python generate_report.py --db kkn_database.db
          </text>
          <text
            x="104"
            y="148"
            className="fill-zinc-800 dark:fill-zinc-200"
            fontFamily="JetBrains Mono, monospace"
            fontSize="13"
          >
            SELECT kategori, SUM(nominal) FROM rab_kkn_120
          </text>
          <text
            x="104"
            y="174"
            className="fill-zinc-500 dark:fill-zinc-400"
            fontFamily="JetBrains Mono, monospace"
            fontSize="13"
          >
            GROUP BY kategori ORDER BY total DESC;
          </text>
          <rect
            x="104"
            y="206"
            width="432"
            height="44"
            rx="6"
            className="fill-emerald-500/10 stroke-emerald-500/35"
            strokeWidth="1"
          />
          <text
            x="122"
            y="233"
            className="fill-emerald-700 dark:fill-emerald-400"
            fontFamily="JetBrains Mono, monospace"
            fontSize="12.5"
          >
            KKN UIN 120 Bendo · 4 web & laporan tersinkron di Vercel
          </text>
          <line
            x1="104"
            y1="286"
            x2="310"
            y2="286"
            className="stroke-zinc-300 dark:stroke-zinc-700"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <line
            x1="104"
            y1="304"
            x2="236"
            y2="304"
            className="stroke-zinc-300/70 dark:stroke-zinc-800"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={project.imageAlt}
      className={`relative flex w-full items-center justify-center overflow-hidden bg-zinc-100 dark:bg-[#101014] ${aspectClass}`}
    >
      <svg
        viewBox="0 0 640 400"
        className="h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <pattern id="grid-collab" width="32" height="32" patternUnits="userSpaceOnUse">
            <path
              d="M 32 0 L 0 0 0 32"
              className="stroke-zinc-300/60 dark:stroke-zinc-800/70"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="640" height="400" fill="url(#grid-collab)" />
        <path
          d="M 160 200 L 320 104 L 480 200 L 320 296 Z"
          className="stroke-blue-600/50 dark:stroke-blue-500/60"
          strokeWidth="1.5"
        />
        <line
          x1="160"
          y1="200"
          x2="480"
          y2="200"
          className="stroke-zinc-400/50 dark:stroke-zinc-700"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <line
          x1="320"
          y1="104"
          x2="320"
          y2="296"
          className="stroke-zinc-400/50 dark:stroke-zinc-700"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        {[
          { cx: 320, cy: 104, label: 'MARKET FEED' },
          { cx: 160, cy: 200, label: 'ORDER SIM' },
          { cx: 480, cy: 200, label: 'PORTFOLIO' },
          { cx: 320, cy: 296, label: 'TRADING UI' },
        ].map((node) => (
          <g key={node.label}>
            <rect
              x={node.cx - 64}
              y={node.cy - 22}
              width="128"
              height="44"
              rx="8"
              className="fill-white stroke-zinc-300 dark:fill-[#15151B] dark:stroke-zinc-700"
              strokeWidth="1.2"
            />
            <text
              x={node.cx}
              y={node.cy + 4}
              textAnchor="middle"
              className="fill-zinc-800 dark:fill-zinc-200"
              fontFamily="JetBrains Mono, monospace"
              fontSize="11"
            >
              {node.label}
            </text>
          </g>
        ))}
        <circle
          cx="320"
          cy="200"
          r="10"
          className="fill-blue-600 dark:fill-blue-500"
        />
        <circle
          cx="320"
          cy="200"
          r="20"
          className="stroke-blue-600/40 dark:stroke-blue-400/40"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}
