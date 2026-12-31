/* Modo EFT (examen final transversal): la plataforma es la misma de las evaluaciones parciales y solo cambian los textos.
   El servidor informa la evaluación en /api/sistema/info. En modo parcial este archivo no hace nada. */
(function () {
  'use strict';
  const REEMPLAZOS = [
    [/En las evaluaciones parciales/g, 'En el examen final transversal'],
    [/a las evaluaciones parciales/g, 'al examen final transversal'],
    [/de tu plataforma de evaluaciones parciales/g, 'de tu plataforma del examen final transversal'],
    [/Evaluaciones parciales de la asignatura/g, 'Examen final transversal de la asignatura'],
    [/Evaluaciones parciales/g, 'Examen final transversal'],
    [/evaluaciones parciales/g, 'examen final transversal'],
    [/Parcial 2: procesamiento batch/g, 'EFT: procesamiento batch'],
    [/Parcial 3: procesamiento streaming/g, 'EFT: procesamiento streaming'],
    [/Evaluación parcial [23]:/g, 'Examen final:'],
    [/Parcial procesamiento (batch|streaming)/g, 'EFT procesamiento $1'],
    [/Pregunta del parcial/g, 'Pregunta del examen'],
    [/Qué harás en el parcial/g, 'Qué harás en el examen'],
    [/Archivos del parcial/g, 'Archivos del examen'],
    [/lo que usarás en el parcial/g, 'lo que usarás en el examen'],
    [/del parcial 2/g, 'del batch'],
    [/del parcial 3/g, 'del streaming'],
    [/de enero a abril/g, 'de septiembre a diciembre'],
    [/enero a abril/g, 'septiembre a diciembre'],
    [/los viajes de enero/g, 'los viajes de un mes'],
    [/^Evaluación$/g, 'EFT'],
  ];
  const PARRAFO_DATOS = 'Los datos parten de los viajes y estaciones reales que publica Citi Bike, adaptados para la asignatura. En este examen consolidas todo lo '
    + 'que practicaste: creas tu Centro de datos, trabajas el histórico de viajes (batch) y el estado de las estaciones en tiempo real (streaming), y los visualizas '
    + 'juntos. Este centro de datos es el origen de todos los datos y desde aquí los llevas a tu bucket de Amazon S3.';
  const NOTA_CASO = ' este centro de datos corresponde al examen final transversal. Es una instancia propia, distinta de la de las actividades semanales '
    + '(caso Cordillera Retail) y de la de los parciales, con su propio bucket. Los datos de cada una no se mezclan. La actividad de streaming '
    + 'viene habilitada desde el inicio.';

  function adaptarTexto(raiz) {
    const it = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = it.nextNode())) {
      let t = n.nodeValue;
      const original = t;
      for (const [re, por] of REEMPLAZOS) t = t.replace(re, por);
      if (t !== original) n.nodeValue = t;
    }
  }

  function reescribirPortada() {
    const ps = document.querySelectorAll('.portada > p:not(.sobretitulo)');
    if (ps.length >= 2 && !ps[1].dataset.eft) { ps[1].textContent = PARRAFO_DATOS; ps[1].dataset.eft = '1'; }
    const nota = document.querySelector('.portada p.nota-caso');
    if (nota && !nota.dataset.eft) {
      const fuerte = document.createElement('strong');
      fuerte.textContent = 'Nota:';
      nota.replaceChildren(fuerte, document.createTextNode(NOTA_CASO));
      nota.dataset.eft = '1';
    }
  }

  function aplicar() {
    document.title = document.title.replace(/Evaluaciones parciales/g, 'Examen final transversal');
    reescribirPortada();
    adaptarTexto(document.body);
  }

  function activar() {
    document.body.classList.add('modo-eft');
    aplicar();
    let pendiente = false;
    new MutationObserver(() => {
      if (pendiente) return;
      pendiente = true;
      setTimeout(() => { pendiente = false; aplicar(); }, 30);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  document.addEventListener('DOMContentLoaded', () => {
    fetch('/api/sistema/info').then((r) => (r.ok ? r.json() : null)).then((i) => {
      if (i && i.evaluacion === 'eft') activar();
    }).catch(() => { /* sin API no hay nada que adaptar */ });
  });
})();
