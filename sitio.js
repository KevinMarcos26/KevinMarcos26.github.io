(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Demostración de la portada */
  var RUBROS = {
    estudio: {
      chat: [["c", "Hola, quiero darme de alta en el monotributo"], ["b", "¡Hola! Te paso los requisitos. ¿A qué te dedicás?"], ["c", "Soy diseñadora, me llamo Laura"], ["b", "Gracias, Laura. Ya le avisé a la contadora."]],
      cols: ["Cliente", "Trámite", "Actividad", "Aviso"], fila: ["Laura", "Alta de monotributo", "Diseño", "Enviado"]
    },
    salud: {
      chat: [["c", "Buenas, necesito turno para una limpieza"], ["b", "¡Hola! Tengo martes 10:00 o jueves 17:30"], ["c", "El jueves. Soy Martín"], ["b", "Listo, Martín. Te recuerdo el miércoles."]],
      cols: ["Paciente", "Motivo", "Turno", "Recordatorio"], fila: ["Martín", "Limpieza", "Jueves 17:30", "Miércoles"]
    },
    inmo: {
      chat: [["c", "¿Sigue disponible el dos ambientes de Nueva Córdoba?"], ["b", "Sí. ¿Querés que te pase fotos y horarios de visita?"], ["c", "Dale, puedo el sábado. Soy Ana"], ["b", "Agendado, Ana. Te espera la asesora a las 11."]],
      cols: ["Interesado", "Propiedad", "Visita", "Asignado"], fila: ["Ana", "2 ambientes", "Sábado 11:00", "Asesora"]
    },
    comercio: {
      chat: [["c", "Hola, ¿tienen envíos a Villa Allende?"], ["b", "¡Sí! ¿Qué estás buscando?"], ["c", "Dos cajas de copas. Soy Diego"], ["b", "Perfecto, Diego. Te paso el total y el enlace de pago."]],
      cols: ["Cliente", "Pedido", "Zona", "Estado"], fila: ["Diego", "2 cajas de copas", "Villa Allende", "Espera el pago"]
    }
  };
  var turno = 0;
  function crear(tag, texto, clase) {
    var e = document.createElement(tag);
    e.textContent = texto; if (clase) e.className = clase;
    return e;
  }
  function mostrar(clave, animar) {
    var r = RUBROS[clave], mio = ++turno, chat = $("chat"), fila = $("demo-fila"), cabeza = $("demo-cabeza");
    chat.replaceChildren(); fila.replaceChildren(); cabeza.replaceChildren();
    r.cols.forEach(function (c) { var th = crear("th", c); th.scope = "col"; cabeza.append(th); fila.append(crear("td", "")); });
    var paso = animar && !quieto ? 850 : 0;
    r.chat.forEach(function (m, i) {
      var poner = function () { if (mio === turno) chat.append(crear("div", m[1], "globo" + (m[0] === "b" ? " bot" : "") + (paso ? " entra" : ""))); };
      paso ? setTimeout(poner, i * paso) : poner();
    });
    r.fila.forEach(function (v, i) {
      var llenar = function () { if (mio !== turno) return; var td = fila.children[i]; td.textContent = v; if (paso) td.className = "llena"; };
      paso ? setTimeout(llenar, r.chat.length * paso + i * 220) : llenar();
    });
  }
  document.querySelectorAll("[data-rubro]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("[data-rubro]").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      mostrar(b.dataset.rubro, true);
    });
  });
  mostrar("estudio", true);

  /* Calculadora: consultas x minutos x días x 52 semanas / 12 meses */
  var horas = 0, usoCalculadora = false;
  function calcular() {
    var c = +$("c-consultas").value, m = +$("c-minutos").value, d = +$("c-dias").value;
    $("o-consultas").textContent = c; $("o-minutos").textContent = m; $("o-dias").textContent = d;
    horas = Math.round(c * m * d * 52 / 12 / 60);
    $("r-horas").textContent = horas < 1 ? "Menos de 1 hora" : horas + (horas === 1 ? " hora" : " horas");
  }
  ["c-consultas", "c-minutos", "c-dias"].forEach(function (id) {
    $(id).addEventListener("input", function () { usoCalculadora = true; calcular(); });
  });
  calcular();
  $("r-llevar").addEventListener("click", function () {
    usoCalculadora = true;
    if (!$("tarea").value) { $("tarea").value = "Responder y cargar consultas: unas " + horas + " horas por mes."; reflejar(); }
  });

  /* Formulario */
  var f = $("formulario"), aviso = $("aviso");
  function dato(n) { return f.elements[n].value.trim(); }
  function reflejar() {
    document.querySelectorAll("[data-de]").forEach(function (td) { td.textContent = dato(td.dataset.de); });
  }
  f.addEventListener("input", function (e) {
    reflejar();
    if (e.target.getAttribute("aria-invalid")) marcar(e.target.name, "");
  });
  function marcar(n, texto) {
    var campo = f.elements[n], er = $("e-" + n);
    er.textContent = texto;
    if (texto) { campo.setAttribute("aria-invalid", "true"); campo.setAttribute("aria-describedby", er.id); }
    else { campo.removeAttribute("aria-invalid"); campo.removeAttribute("aria-describedby"); }
  }
  function contactoValido(v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || (/^[\d\s()+.\-]+$/.test(v) && v.replace(/\D/g, "").length >= 8);
  }
  function validar() {
    var e = {
      nombre: dato("nombre") ? "" : "Escribí tu nombre.",
      contacto: contactoValido(dato("contacto")) ? "" : "Escribí un correo o un WhatsApp con código de área.",
      tarea: dato("tarea") ? "" : "Contame en una línea qué tarea es.",
      permiso: f.elements.permiso.checked ? "" : "Necesito tu permiso para poder responderte."
    };
    var malos = Object.keys(e).filter(function (n) { marcar(n, e[n]); return e[n]; });
    if (malos.length) f.elements[malos[0]].focus();
    return !malos.length;
  }
  function enlaceWhatsApp() {
    var t = "Hola Kevin, soy " + dato("nombre") + (dato("negocio") ? ", de " + dato("negocio") : "") + ". Quiero automatizar esto: " + dato("tarea");
    return "https://wa.me/" + window.CONFIG.whatsapp + "?text=" + encodeURIComponent(t);
  }
  function decir(texto, clase, enlace) {
    aviso.className = "ancho aviso " + clase; aviso.textContent = texto;
    if (enlace) { var a = crear("a", "Enviar por WhatsApp"); a.href = enlace; a.target = "_blank"; a.rel = "noopener"; aviso.append(" ", a); }
  }
  f.addEventListener("submit", async function (ev) {
    ev.preventDefault();
    if (!validar()) return;
    if (!window.CONFIG.destino) {
      window.open(enlaceWhatsApp(), "_blank", "noopener");
      decir("Abrí WhatsApp con tu consulta escrita. Solo falta que aprietes enviar. Si no se abrió:", "bien", enlaceWhatsApp());
      return;
    }
    if (dato("sitio")) { decir("Consulta enviada.", "bien"); return; } // robot: no se envía
    var boton = f.querySelector("button[type=submit]"), q = new URLSearchParams(location.search);
    var cuerpo = new URLSearchParams({
      nombre: dato("nombre"), negocio: dato("negocio"), contacto: dato("contacto"), tarea: dato("tarea"),
      permiso: "sí", sitio: dato("sitio"), horas_mes: usoCalculadora ? String(horas) : "",
      origen: q.get("utm_source") || q.get("de") || "directo"
    });
    boton.disabled = true; decir("Enviando la consulta.", "");
    try {
      // Airtable recibe el envío, pero no deja leer su respuesta desde otra web.
      var ciego = window.CONFIG.destino.indexOf("https://hooks.airtable.com/") === 0;
      var r = await fetch(window.CONFIG.destino, { method: "POST", body: cuerpo, mode: ciego ? "no-cors" : "cors" });
      if (!ciego) {
        var j = await r.json(); // si no responde JSON, no se da por recibida
        if (!r.ok || j.ok === false) throw new Error("rechazada");
      }
      $("estado-fila").textContent = "Enviada"; $("estado-fila").parentNode.className = "lista";
      decir("Consulta enviada. Te respondo al contacto que dejaste. Si es urgente:", "bien", enlaceWhatsApp());
      f.reset();
    } catch (e) {
      decir("La consulta no se pudo guardar. Tus datos siguen en el formulario.", "mal", enlaceWhatsApp());
    } finally { boton.disabled = false; }
  });
})();
