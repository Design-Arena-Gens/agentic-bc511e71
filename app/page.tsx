import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="container">
      <div className="card">
        <div className="h">Agentic Resume Tailor</div>
        <p className="subtle">Upload your base resume (.docx). Then, send any job link via WhatsApp to your Twilio number pointing to the webhook below. You will receive tailored DOCX and PDF links back in WhatsApp.</p>

        <form className="mt" action="/api/upload" method="post" encType="multipart/form-data">
          <label>Upload base resume (.docx)</label>
          <input className="input mt" type="file" name="resume" accept=".docx" required />
          <div className="row mt">
            <button className="button" type="submit">Upload</button>
            <Link className="link" href="/recent">View recent outputs</Link>
          </div>
        </form>

        <div className="mt">
          <div className="h">WhatsApp Webhook</div>
          <p className="subtle">Set your WhatsApp sandbox/number inbound webhook to:</p>
          <code>https://agentic-bc511e71.vercel.app/api/whatsapp</code>
          <p className="subtle mt">Send a message containing a job URL. You will receive links to tailored DOCX and PDF.</p>
        </div>
      </div>
    </div>
  );
}
