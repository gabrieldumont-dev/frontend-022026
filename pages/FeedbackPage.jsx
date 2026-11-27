import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { essayService } from '../services/essayService';
import '../styles/feedback.css';

function normalizeCompetencies(items = []) {
  if (!Array.isArray(items)) return [];
  return items.map((item, index) => ({
    code: item.code || `C${index + 1}`,
    label: item.label || item.nome || `Competencia ${index + 1}`,
    score: Number(item.score ?? item.nota ?? 0),
    comentario: item.comentario || '',
  }));
}

// O POST /redacao devolve { redacao: {...}, responseFeedback: {...} }, enquanto
// o histórico devolve a redação "achatada" ({ _id, tema, redacao: 'texto', ... }).
// Aqui deixamos tudo no formato achatado para a tela renderizar igual nos dois casos.
function normalizeResult(raw) {
  if (!raw) return null;
  if (raw.redacao && typeof raw.redacao === 'object') {
    const { redacao, ...rest } = raw;
    return { ...rest, ...redacao };
  }
  return raw;
}

function asText(value) {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  return '';
}

export default function FeedbackPage() {
  const { id } = useParams();
  const location = useLocation();
  const initial = normalizeResult(location.state?.result);
  const [result, setResult] = useState(initial);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');

    // Busca os dados da redação localmente (quando disponíveis) e sempre
    // consulta o feedback atualizado no backend ao abrir esta tela.
    Promise.all([
      result ? Promise.resolve(result) : essayService.getById(id).catch(() => null),
      essayService.getFeedbackByEssayId(id),
    ])
      .then(([essayResult, feedbackResult]) => {
        if (!active) return;
        const essay = normalizeResult(essayResult) || {};
        setResult({
          ...essay,
          responseFeedback: feedbackResult || essay.responseFeedback,
        });
      })
      .catch((err) => {
        if (active) setError(err.message || 'Não foi possível carregar o feedback.');
      });

    return () => { active = false; };
    // A consulta deve acontecer ao abrir a página ou quando o ID da redação mudar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (error) return <main className="page feedback-page"><div className="container error-state surface"><span className="eyebrow">Feedback</span><h1>Nao foi possivel abrir esta correcao.</h1><p>{error}</p><Link className="button button--quiet" to="/historico">Voltar ao historico</Link></div></main>;
  if (!result) return <main className="page feedback-page"><div className="container route-loading"><span className="route-loading__dot" /><p>Carregando resultado...</p></div></main>;

  const rawFeedback = result.responseFeedback || result.feedback;
  const feedbackData = typeof rawFeedback === 'string'
    ? { feedback: rawFeedback }
    : (rawFeedback || {});
  const essayData = result;
  const score = Number(feedbackData.nota ?? result.nota ?? result.nota_final ?? result.score ?? 0);
  const competencies = normalizeCompetencies(result.competencias);
  const strengths = result.pontosFortes || result.pontos_fortes || [];
  const improvements = result.pontosMelhorar || result.pontos_melhorar || [];

  return (
    <main className="page feedback-page">
      <div className="container feedback-top">
        <div><span className="eyebrow">Feedback da reda&ccedil;&atilde;o</span><h1 className="page-heading">Seu texto j&aacute; mostra progresso.</h1><p className="page-copy">{asText(essayData.tema) || 'Resultado da avaliação da redação enviada.'}</p></div>
        {/* <div><span className="eyebrow">Feedback da reda&ccedil;&atilde;o</span><h1 className="page-heading">Seu texto j&aacute; mostra progresso.</h1></div> */}
        <div className="feedback-score-card"><span>Nota estimada</span><strong>{score || '-'}</strong><small>de 1000 pontos</small></div>
      </div>

      <div className="container feedback-grid">
        <section className="feedback-main surface">
          <div className="feedback-main__header"><div><span className="badge">Vis&atilde;o geral</span><h2>{asText(essayData.titulo) || 'Redação enviada'}</h2></div><span className="feedback-status">corre&ccedil;&atilde;o conclu&iacute;da</span></div>
          <p>{asText(essayData.redacao)}</p>
          <div className="feedback-main__header"><h2>{'Feedback'}</h2></div>
          <p className="feedback-summary">{asText(feedbackData.feedback)}</p>

          <div className="competency-results">
            {competencies.map((item) => {
              const percent = Math.min(100, Math.max(0, (item.score / 200) * 100));
              return (
                <article className="competency-result" key={item.code} title={item.comentario}>
                  <div className="competency-result__head"><span>{item.code}</span><div><strong>{item.label}</strong><small>{item.score} / 200</small></div></div>
                  <div className="competency-result__track" aria-label={`${item.score} de 200 pontos`}><i style={{ width: `${percent}%` }} /></div>
                </article>
              );
            })}
          </div>
        </section>

        {/* <aside className="feedback-side">
          <section className="feedback-list feedback-list--good"><span className="feedback-list__symbol">+</span><h2>O que funcionou</h2><ul>{strengths.map((item) => <li key={item}>{item}</li>)}</ul></section>
          <section className="feedback-list feedback-list--next"><span className="feedback-list__symbol">&rarr;</span><h2>Pr&oacute;ximo foco</h2><ul>{improvements.map((item) => <li key={item}>{item}</li>)}</ul></section>
        </aside> */}
      </div>

      <div className="container feedback-actions">
        <div><span>Pr&oacute;ximo treino</span><strong>{asText(result.proximoTreino) || 'Reescreva um paragrafo aplicando uma das sugestoes acima.'}</strong></div>
        <div><Link className="button button--quiet" to="/historico">Ver hist&oacute;rico</Link><Link className="button button--primary" to="/nova-redacao">Nova reda&ccedil;&atilde;o &rarr;</Link></div>
      </div>
    </main>
  );
}
