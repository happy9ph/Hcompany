// « 21 ZMW », « 0,50 USD ». La devise vient du serveur ; rien n'est converti.
export const money = (n, c) => `${Number(n || 0).toLocaleString("fr-FR", { minimumFractionDigits: Number.isInteger(Number(n || 0)) ? 0 : 2, maximumFractionDigits: 2 })} ${c}`;
