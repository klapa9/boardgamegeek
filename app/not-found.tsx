import Link from 'next/link';

export default function NotFound() {
  return <main className="vg-wrap py-16"><h1 className="vg-title">Pagina niet beschikbaar</h1>
    <p>Kwam je via een uitnodiging? Vraag de organisator om een nieuwe link.</p>
    <Link href="/spelavonden" className="neo-button neo-button-primary mt-5">Mijn spelavonden</Link></main>;
}
