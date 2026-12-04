import { redirect } from "next/navigation";

export default function SignUpPage() {
  redirect("/entrar?modo=cadastro");
}
