export default function Logo({ size = "default", className = "" }) {
  // Tamaños predefinidos
  const sizes = {
    small: { width: 32, height: 32 }, // Para headers
    default: { width: 48, height: 48 }, // Para home
    large: { width: 80, height: 80 }  // Para login
  };

  const { width, height } = sizes[size] || sizes.default;

  return (
    <svg 
      width={width} 
      height={height} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="var(--secondary)" />
        </linearGradient>
      </defs>
      {/* Bolsa de compras abstracta */}
      <path 
        d="M20 35H80L70 90H30L20 35Z" 
        stroke="url(#logoGradient)" 
        strokeWidth="6" 
        strokeLinejoin="round"
      />
      {/* Asa de la bolsa */}
      <path 
        d="M35 35V25C35 15 40 10 50 10C60 10 65 15 65 25V35" 
        stroke="url(#logoGradient)" 
        strokeWidth="6" 
        strokeLinecap="round"
      />
      {/* Nodo/Circuito "Smart" en el centro */}
      <circle cx="50" cy="60" r="8" fill="url(#logoGradient)" />
      <path d="M50 60L30 50" stroke="url(#logoGradient)" strokeWidth="3" />
      <path d="M50 60L70 50" stroke="url(#logoGradient)" strokeWidth="3" />
      <path d="M50 60L50 80" stroke="url(#logoGradient)" strokeWidth="3" />
    </svg>
  );
}
