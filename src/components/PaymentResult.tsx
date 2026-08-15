import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

export function PaymentResult() {
  const location = useLocation();
  const path = location.pathname; // /success, /failure, or /pending

  let icon = <CheckCircle size={80} className="text-green-500 mb-6 animate-bounce" />;
  let title = "¡Pago Exitoso!";
  let message = "Tu orden ha sido confirmada y ya estamos preparando tu producto personalizado.";

  if (path === '/failure') {
    icon = <XCircle size={80} className="text-red-500 mb-6" />;
    title = "Hubo un problema con tu pago";
    message = "No pudimos procesar tu tarjeta. Por favor intenta con otro medio de pago.";
  } else if (path === '/pending') {
    icon = <Clock size={80} className="text-yellow-500 mb-6" />;
    title = "Pago Pendiente";
    message = "Tu pago está siendo procesado. Te enviaremos un correo cuando se apruebe.";
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden antialiased bg-surface items-center justify-center">
      <div className="ambient-glow glow-violet"></div>
      <div className="ambient-glow glow-cyan"></div>
      
      <div className="glass-panel p-10 rounded-3xl flex flex-col items-center max-w-md text-center z-10 border border-white/10 shadow-2xl">
        {icon}
        <h1 className="text-headline-md font-extrabold text-white mb-4">{title}</h1>
        <p className="text-on-surface-variant font-body-md mb-8">{message}</p>
        <Link to="/" className="gradient-btn text-white px-8 py-3 rounded-full font-label-lg shadow-lg hover:shadow-primary/25 transition-all">
          Volver al Inicio
        </Link>
      </div>
    </div>
  );
}
