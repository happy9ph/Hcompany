"use client";
// Formulaire de démonstration : les champs sont utilisables, la soumission est neutralisée (Phase 1, aucun envoi).
export default function DemoForm({ children, ...rest }) {
  return <form onSubmit={(e) => e.preventDefault()} noValidate {...rest}>{children}</form>;
}
