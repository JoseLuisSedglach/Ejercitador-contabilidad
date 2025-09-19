document.addEventListener("DOMContentLoaded", () => {
  // --- Utilidades ---
  function parseMoney(input) {
    if (input == null) return 0;
    const s = String(input).replace(/\s+/g, "").replace(/,/g, "");
    const n = Number(s);
    return Number.isFinite(n) ? n : 0;
  }
  function formatMoney(n) {
    return Number(n).toLocaleString("es-MX", { maximumFractionDigits: 0 });
  }

  // --- Clave de evaluación ---
  const answerKey = {
    cargo1: 850000,  // Bancos (CARGO)
    cargo2: 120000,  // Cobro cheque por máquina envasadora (CARGO)
    cargo3: 25000,   // Pago de Zaza SA (CARGO)
    abono1: 17700,   // Pago proveedor Inmobiliaria SA (ABONO)
    abono3: 70000,   // Viáticos a Monterrey (ABONO)
  };

  // --- DOM ---
  const els = {
    cargo1: document.getElementById("cargo1"),
    cargo2: document.getElementById("cargo2"),
    cargo3: document.getElementById("cargo3"),
    abono1: document.getElementById("abono1"),
    abono3: document.getElementById("abono3"),
    totalCargo: document.getElementById("totalCargo"),
    totalAbono: document.getElementById("totalAbono"),
    saldoFinal: document.getElementById("saldoFinal"),
    btnRevisar: document.getElementById("btnRevisar"),
    resultado: document.getElementById("resultado"),
  };

  // Si algo esencial falta, avisa en consola (ayuda a detectar IDs mal escritos)
  const requiredIds = ["cargo1","cargo2","cargo3","abono1","abono3","totalCargo","totalAbono","saldoFinal","btnRevisar","resultado"];
  requiredIds.forEach(id => {
    if (!els[id]) console.error(`❌ Falta el elemento con id="${id}" en el HTML`);
  });

  const inputFields = ["cargo1","cargo2","cargo3","abono1","abono3"]
    .map(k => els[k])
    .filter(Boolean);

  // Formateo en blur + limpiar estados en input
  inputFields.forEach((el) => {
    el.addEventListener("blur", () => {
      const val = parseMoney(el.value);
      el.value = val ? formatMoney(val) : "";
    });
    el.addEventListener("input", () => el.classList.remove("error","ok"));
  });

  // Cálculo de totales y saldo (saldo final = cargo - abono)
  function computeTotals() {
    const cargoTotal =
      parseMoney(els.cargo1?.value) +
      parseMoney(els.cargo2?.value) +
      parseMoney(els.cargo3?.value);

    const abonoTotal =
      parseMoney(els.abono1?.value) +
      parseMoney(els.abono3?.value);

    if (els.totalCargo) els.totalCargo.textContent = formatMoney(cargoTotal);
    if (els.totalAbono) els.totalAbono.textContent = formatMoney(abonoTotal);
    if (els.saldoFinal) els.saldoFinal.textContent = formatMoney(cargoTotal - abonoTotal);

    return { cargoTotal, abonoTotal };
  }

  // Revisión (marca aciertos/errores)
  function revisar() {
    let aciertos = 0;
    inputFields.forEach((el) => el.classList.remove("error","ok"));

    for (const key of Object.keys(answerKey)) {
      const el = els[key];
      if (!el) { console.error(`No se encontró input ${key}`); continue; }
      const val = parseMoney(el.value);
      if (val === answerKey[key]) {
        el.classList.add("ok");
        aciertos += 1;
      } else {
        el.classList.add("error");
      }
    }

    const { cargoTotal, abonoTotal } = computeTotals();

    if (els.resultado) {
      if (aciertos === 5) {
        els.resultado.textContent =
          `✅ ¡Perfecto! ${aciertos}/5 aciertos. Totales → Cargo: ${formatMoney(cargoTotal)}, Abono: ${formatMoney(abonoTotal)}. Saldo final: ${formatMoney(cargoTotal - abonoTotal)}.`;
        els.resultado.className = "mt-4 text-center font-medium text-green-700";
      } else {
        els.resultado.textContent =
          `⚠️ ${aciertos}/5 aciertos. Revisa los campos en rojo. Totales → Cargo: ${formatMoney(cargoTotal)}, Abono: ${formatMoney(abonoTotal)}. Saldo final: ${formatMoney(cargoTotal - abonoTotal)}.`;
        els.resultado.className = "mt-4 text-center font-medium text-amber-700";
      }
    }
  }

  // Totales en tiempo real
  inputFields.forEach((el) => el.addEventListener("input", computeTotals));

  // Botón (con guard clause si no existe)
  if (els.btnRevisar) {
    els.btnRevisar.addEventListener("click", revisar);
  } else {
    console.error('❌ No existe el botón con id="btnRevisar"');
  }

  // Estado inicial
  computeTotals();
});
