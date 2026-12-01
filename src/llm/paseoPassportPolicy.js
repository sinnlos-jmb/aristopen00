// Estado exclusivamente en la sesión existente. Nunca en localStorage ni MariaDB.
export const passportDecision=s=>['accepted','denied'].includes(s?.paseoPassport)?s.paseoPassport:'pending';
export const passportAllowsArchive=s=>passportDecision(s)==='accepted';
