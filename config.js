// Webhook de la automatización "Lead de la web" en Airtable.
// Solo permite enviar consultas: no da acceso a leer la base.
// Si llega spam, creá un webhook nuevo en Airtable y reemplazá esta dirección.
// Si queda vacío, el formulario abre WhatsApp con la consulta ya escrita.
window.CONFIG = {
  destino: "https://hooks.airtable.com/workflows/v1/genericWebhook/appbMKZxDwy4Ln0Nu/wflyrCBxnbaoE7XQ6/wtr28rTDxLNW800qe",
  whatsapp: "5493514591926"
};
