interface WaveDividerProps {
  variant?: 'toCream' | 'fromCream' | 'footerWave';
}

export function WaveDivider({ variant = 'toCream' }: WaveDividerProps) {
  if (variant === 'toCream') {
    return (
      <div className="relative w-full overflow-hidden leading-none -mb-px select-none" aria-hidden="true">
        <svg
          viewBox="0 0 1440 76"
          preserveAspectRatio="none"
          className="w-full h-10 md:h-14 block"
        >
          <path
            d="M0,28 C280,74 580,-10 920,34 C1160,64 1320,24 1440,12 L1440,76 L0,76 Z"
            fill="#FFC928"
          />
          <path
            d="M0,42 C320,82 640,4 980,46 C1200,72 1340,36 1440,26 L1440,76 L0,76 Z"
            fill="#FFF2D9"
          />
        </svg>
      </div>
    );
  }

  if (variant === 'fromCream') {
    return (
      <div className="relative w-full overflow-hidden leading-none -mt-px select-none" aria-hidden="true">
        <svg
          viewBox="0 0 1440 76"
          preserveAspectRatio="none"
          className="w-full h-10 md:h-14 block"
        >
          <path
            d="M0,0 L1440,0 L1440,36 C1220,76 900,12 560,48 C290,76 110,44 0,24 Z"
            fill="#FFC928"
          />
          <path
            d="M0,0 L1440,0 L1440,22 C1210,62 880,0 540,36 C280,64 100,32 0,12 Z"
            fill="#FFF2D9"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="relative w-full overflow-hidden leading-none select-none" aria-hidden="true">
      <svg
        viewBox="0 0 1440 54"
        preserveAspectRatio="none"
        className="w-full h-8 md:h-11 block"
      >
        <path
          d="M0,20 C360,54 780,-6 1140,28 C1290,42 1380,32 1440,22 L1440,54 L0,54 Z"
          fill="#C91D16"
        />
        <path
          d="M0,32 C380,58 800,6 1160,36 C1300,48 1385,40 1440,34 L1440,54 L0,54 Z"
          fill="#FFC928"
        />
        <path
          d="M0,44 C400,56 820,24 1180,44 C1320,52 1390,48 1440,44 L1440,54 L0,54 Z"
          fill="#21120D"
        />
      </svg>
    </div>
  );
}
