'use client';

export function AuthCardHeader({
  title,
  lines,
}: {
  title: string;
  lines: string[];
}) {
  return (
    <header className="mb-6 text-center">
      <h1 className="text-2xl font-bold text-text-color">{title}</h1>
      <p className="mt-2 text-[0.75rem] leading-[1.25rem] text-gray">
        {lines.map((line, index) => (
          <span key={index} className="block">
            {line}
          </span>
        ))}
      </p>
    </header>
  );
}
