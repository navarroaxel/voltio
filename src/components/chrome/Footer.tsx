export function Footer() {
  return (
    <footer className="mt-8 border-t border-neutral-200 px-4 py-6 text-sm text-neutral-500 sm:px-6 dark:border-neutral-800 dark:text-neutral-400">
      <div className="mx-auto max-w-6xl space-y-2">
        <p>
          <span className="font-medium text-neutral-700 dark:text-neutral-200">
            Voltio
          </span>{" "}
          reúne simuladores, apuntes y laboratorios de{" "}
          <span className="font-medium">Electrotecnia II</span>.
        </p>
        <p>
          UTN FRBA · Ingeniería en Energía Eléctrica · Material de estudio hecho
          por estudiantes.
        </p>
        <p className="text-xs">
          No reemplaza a la bibliografía ni a las clases de la cátedra: verificá
          siempre con el material oficial.
        </p>
      </div>
    </footer>
  );
}
