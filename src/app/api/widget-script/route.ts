export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || origin;

  const script = `(function () {
  var script = document.currentScript;
  if (!script) return;
  var businessId = script.getAttribute('data-business-id');
  if (!businessId) {
    console.warn('[VoxDesk] Missing data-business-id attribute on widget script.');
    return;
  }
  var appUrl = script.getAttribute('data-app-url') || ${JSON.stringify(appUrl)};
  var color = script.getAttribute('data-color') || '#22c55e';
  var position = script.getAttribute('data-position') || 'bottom-right';
  var side = position === 'bottom-left' ? 'left' : 'right';
  var frameWidth = 400;
  var frameHeight = 640;

  var host = document.createElement('div');
  host.id = 'voxdesk-widget-host';
  host.style.position = 'fixed';
  host.style.bottom = '20px';
  host.style[side] = '20px';
  host.style.zIndex = '2147483000';
  host.style.fontFamily = 'Inter, system-ui, sans-serif';

  var frame = document.createElement('iframe');
  frame.src = appUrl + '/widget-demo?businessId=' + encodeURIComponent(businessId) + '&embed=1';
  frame.allow = 'microphone';
  frame.title = 'AI Voice Assistant';
  frame.style.border = 'none';
  frame.style.borderRadius = '16px';
  frame.style.boxShadow = '0 12px 40px rgba(0,0,0,0.35)';
  frame.style.width = frameWidth + 'px';
  frame.style.height = frameHeight + 'px';
  frame.style.display = 'none';
  frame.style.marginBottom = '12px';
  frame.style.background = '#0d1518';

  var button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', 'Open AI voice assistant');
  button.style.display = 'flex';
  button.style.alignItems = 'center';
  button.style.justifyContent = 'center';
  button.style.width = '60px';
  button.style.height = '60px';
  button.style.borderRadius = '50%';
  button.style.border = 'none';
  button.style.cursor = 'pointer';
  button.style.color = '#fff';
  button.style.background = color;
  button.style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)';
  button.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>';

  var isOpen = false;
  button.addEventListener('click', function () {
    isOpen = !isOpen;
    frame.style.display = isOpen ? 'block' : 'none';
  });

  host.appendChild(frame);
  host.appendChild(button);
  document.body.appendChild(host);

  window.addEventListener('message', function (event) {
    if (event.data === 'voxdesk:close') {
      isOpen = false;
      frame.style.display = 'none';
    }
  });
})();`;

  return new Response(script, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, max-age=300",
    },
  });
}
