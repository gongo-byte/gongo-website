import React from 'react';
import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#070A10] text-gray-100 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden selection:bg-brand-500 selection:text-white">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header / Logo */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center z-10">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-500 text-white font-black text-2xl shadow-lg shadow-brand-500/30 mb-3">
          G
        </div>
        <h2 className="text-2xl font-extrabold tracking-tight text-white">
          GONGO Marketplace Operations
        </h2>
        <p className="mt-1 text-xs text-gray-400">
          Secure Administrative Control & Operations Console
        </p>
      </div>

      {/* Main Form Container */}
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
        <div className="bg-[#111827]/80 backdrop-blur-xl border border-gray-800 py-8 px-6 shadow-2xl rounded-2xl sm:px-10">
          <Outlet />
        </div>

        <p className="mt-6 text-center text-xs text-gray-500">
          Protected System • All administrative actions are recorded in immutable audit logs
        </p>
      </div>
    </div>
  );
}
