export const dividirNombreCompleto = (nombreCompleto: string) => {
  const palabras = nombreCompleto.trim().split(/\s+/);

  return {
    nombre: palabras[0],
    apellido: palabras.slice(1).join(' '),
  };
};
