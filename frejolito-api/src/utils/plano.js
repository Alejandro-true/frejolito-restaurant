// Convierte una instancia de Sequelize (o null) en un objeto plano de JavaScript
export const plano = (fila) => (fila ? fila.get({ plain: true }) : null);
