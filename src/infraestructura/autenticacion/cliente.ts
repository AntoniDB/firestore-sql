"use client";
import { createAuthClient } from "better-auth/react";

/**
 * Cliente de Better Auth para componentes del navegador.
 * Sin baseURL: usa el mismo dominio de la app.
 */
export const clienteAuth = createAuthClient();
