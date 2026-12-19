// Shared drinking window (maturity traffic light) helper

export function getMaturityInfo(drinkFrom, drinkTo, currentYear = new Date().getFullYear()) {
  const from = drinkFrom ? parseInt(drinkFrom, 10) : null;
  const to = drinkTo ? parseInt(drinkTo, 10) : null;
  if (!from && !to) {
    return { status: 'none', dot: '', label: '', shortLabel: '', color: '#94a3b8', bg: 'transparent' };
  }

  // Too young: before drinkFrom
  if (from && currentYear < from) {
    return {
      status: 'young',
      dot: '🟡',
      label: `Giovane — ideale dal ${from}${to ? ` al ${to}` : ''}`,
      shortLabel: `Giovane (${from}–${to || '+'})`,
      color: '#b45309',
      bg: '#fef3c7',
    };
  }

  // Drink soon / past peak: within last 2 years of window or past drinkTo
  if (to && currentYear >= to - 1) {
    const past = currentYear > to;
    return {
      status: 'soon',
      dot: '🔴',
      label: past
        ? `Oltre finestra ottimale (era fino al ${to}) — da bere subito`
        : `Da bere presto (entro il ${to})`,
      shortLabel: past ? `Oltre picco (${to})` : `Bere presto (${to})`,
      color: '#b91c1c',
      bg: '#fee2e2',
    };
  }

  // Ready now (inside optimal window)
  return {
    status: 'ready',
    dot: '🟢',
    label: `Pronto ora (${from || '?'}–${to || '+'})`,
    shortLabel: `Pronto (${from || '?'}–${to || '+'})`,
    color: '#047857',
    bg: '#d1fae5',
  };
}
