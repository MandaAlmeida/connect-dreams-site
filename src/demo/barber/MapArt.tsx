/** Mapa ilustrado (empresa fictícia). No site real, entra o mapa do Google com a localização. */
export function MapArt({ theme }: { theme: 'light' | 'dark' }) {
  const light = theme === 'light';
  const minor = [-300, -210, -120, -30, 60, 150, 240, 330, 420, 510, 600, 690, 780, 870, 960, 1050];
  const pin = light ? { x: 400, y: 345 } : { x: 830, y: 130 };
  return (
    <svg className="bmapart" viewBox={light ? '0 0 800 430' : '0 0 1200 260'} preserveAspectRatio={light ? 'xMidYMid slice' : 'xMaxYMid slice'} role="img" aria-label="Mapa ilustrativo com a localização da Dom Corte">
      <rect width="1200" height="460" fill={light ? '#f3f1ec' : '#1c2128'} />
      <g transform="rotate(-32 600 215)" stroke={light ? '#fff' : '#2c333d'} strokeWidth={light ? 8 : 9}>
        {minor.map((y) => <path key={'h' + y} d={`M-400 ${y}H1600`} />)}
        {minor.concat(1140, 1230).map((x, i) => <path key={'v' + x} d={`M${x + (i % 3) * 14} -500V1000`} />)}
        <g stroke={light ? '#d5dbe6' : '#3b4552'} strokeWidth={light ? 14 : 20}>
          <path d="M-400 240H1600M-400 510H1600M344 -500V1000M960 -500V1000" />
        </g>
      </g>
      {light ? (
          <g fontSize="19" fontWeight="600">
            <circle cx="582" cy="138" r="17" fill="#2f9a5a" />
            <path d="M582 127l8 11h-5l6 8h-18l6-8h-5z" fill="#fff" />
            <text x="608" y="145" fill="#23804a">Praça da Matriz</text>
            <text x={pin.x + 26} y={pin.y - 14} fill="#c5221f" stroke="#f3f1ec" strokeWidth="5" paintOrder="stroke">Dom Corte Barbearia</text>
          </g>
      ) : (
        <g fill="#c9ced6" fontSize="15" fontWeight="600">
          <text transform="translate(985 190) rotate(-32)">R. João Pessoa</text>
        </g>
      )}
      <g transform={`translate(${pin.x} ${pin.y})`}>
        <path d="M0 0C-5-16-21-23-21-41a21 21 0 0 1 42 0C21-23 5-16 0 0Z" fill={light ? '#e23b30' : '#f6c44c'} />
        <circle cy="-41" r="8" fill={light ? '#7d1510' : '#1c2128'} />
      </g>
    </svg>
  );
}
