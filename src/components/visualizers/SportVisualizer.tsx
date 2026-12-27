import React, { useEffect, useState } from 'react';
import type { Match } from '../../types';
import { getSportById } from '../../data/sports';
import { getTeamById } from '../../data/leaguesTeams';

export const HLS_STREAM_CONFIG = {
  // TODO: Plug licensed HLS (.m3u8) stream endpoints here when production rights are configured.
  enabled: false,
  baseUrl: 'https://streams.midanlive.example/hls/',
};

interface VisualizerProps {
  match: Match;
  playing?: boolean;
  compact?: boolean;
}

export const SportVisualizer: React.FC<VisualizerProps> = ({
  match,
  playing = true,
  compact = false,
}) => {
  const [phase, setPhase] = useState(0);
  const sport = getSportById(match.sportId);
  const home = getTeamById(match.homeTeamId);
  const away = getTeamById(match.awayTeamId);
  const vType = sport?.visualizer || 'soccer';

  useEffect(() => {
    if (!playing || match.status !== 'live') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const id = window.setInterval(() => {
      setPhase((p) => (p + 1) % 360);
    }, 90);
    return () => window.clearInterval(id);
  }, [playing, match.status]);

  const rad = (phase * Math.PI) / 180;
  const ballX = 50 + Math.sin(rad * 1.4) * 26;
  const ballY = 50 + Math.cos(rad * 0.9) * 18;
  const homeCol = home?.crest.accent || '#F5A623';
  const awayCol = away?.crest.accent || '#60A5FA';

  const renderField = () => {
    switch (vType) {
      case 'cricket':
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <defs>
              <radialGradient id="crickGrass" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#1E5F3E" />
                <stop offset="70%" stopColor="#15472E" />
                <stop offset="100%" stopColor="#0C2A1B" />
              </radialGradient>
            </defs>
            <rect width="800" height="450" fill="#0B1F16" />
            <ellipse cx="400" cy="225" rx="345" ry="190" fill="url(#crickGrass)" stroke="#E5E7EB" strokeOpacity="0.65" strokeWidth="3" />
            <ellipse cx="400" cy="225" rx="175" ry="102" fill="none" stroke="#FFFFFF" strokeOpacity="0.35" strokeDasharray="8 8" strokeWidth="2" />
            {/* Pitch strip */}
            <rect x="382" y="168" width="36" height="114" rx="4" fill="#C49A6C" stroke="#8C6B46" strokeWidth="1.5" />
            <line x1="382" y1="184" x2="418" y2="184" stroke="#FFFFFF" strokeWidth="2" />
            <line x1="382" y1="266" x2="418" y2="266" stroke="#FFFFFF" strokeWidth="2" />
            {/* Wagon wheel lines if available */}
            {match.cricket?.wagonWheel.map((w, i) => {
              const a = (w.angle * Math.PI) / 180;
              const tx = 400 + Math.cos(a) * (w.dist * 320);
              const ty = 225 + Math.sin(a) * (w.dist * 175);
              return (
                <line
                  key={i}
                  x1="400"
                  y1="225"
                  x2={tx}
                  y2={ty}
                  stroke={w.runs === 6 ? '#F5A623' : w.runs === 4 ? '#34D399' : '#CBD5E1'}
                  strokeWidth={w.runs >= 4 ? 2.5 : 1.2}
                  strokeOpacity={w.runs >= 4 ? 0.72 : 0.35}
                />
              );
            })}
            {/* Fielders */}
            {[
              [220, 140], [580, 140], [260, 310], [540, 310],
              [330, 180], [470, 180], [310, 260], [490, 260],
              [400, 95],
            ].map(([fx, fy], idx) => (
              <circle key={idx} cx={fx} cy={fy} r={compact ? 5 : 6.5} fill={awayCol} stroke="#0C1210" strokeWidth="2" />
            ))}
            {/* Active ball trajectory */}
            <circle cx={400 + Math.cos(rad * 2) * 140} cy={225 + Math.sin(rad * 2) * 85} r="5.5" fill="#FDE047" stroke="#0C1210" strokeWidth="1.5" />
            <circle cx="400" cy="256" r="6.5" fill={homeCol} stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="400" cy="192" r="6.5" fill={homeCol} stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        );

      case 'kabaddi':
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <rect width="800" height="450" fill="#101820" />
            {/* Mat base */}
            <rect x="70" y="65" width="660" height="320" rx="14" fill="#164E63" stroke="#E2E8F0" strokeWidth="3" />
            {/* Lobbies */}
            <rect x="70" y="65" width="660" height="46" fill="#B45309" fillOpacity="0.6" />
            <rect x="70" y="339" width="660" height="46" fill="#B45309" fillOpacity="0.6" />
            {/* Midline & Baulk / Bonus */}
            <line x1="400" y1="65" x2="400" y2="385" stroke="#FFFFFF" strokeWidth="4" />
            <line x1="220" y1="65" x2="220" y2="385" stroke="#FDE047" strokeWidth="2.5" strokeDasharray="8 6" />
            <line x1="580" y1="65" x2="580" y2="385" stroke="#FDE047" strokeWidth="2.5" strokeDasharray="8 6" />
            <line x1="150" y1="65" x2="150" y2="385" stroke="#F97316" strokeWidth="2" />
            <line x1="650" y1="65" x2="650" y2="385" stroke="#F97316" strokeWidth="2" />
            {!compact && (
              <>
                <text x="400" y="54" textAnchor="middle" fill="#CBD5E1" fontSize="13" fontWeight="600">MIDLINE</text>
                <text x="220" y="408" textAnchor="middle" fill="#FDE047" fontSize="12" fontWeight="600">BAULK LINE</text>
                <text x="580" y="408" textAnchor="middle" fill="#FDE047" fontSize="12" fontWeight="600">BONUS LINE</text>
              </>
            )}
            {/* Defenders */}
            {[[590, 155], [610, 225], [590, 295], [520, 175], [520, 275]].map(([x, y], i) => (
              <circle key={i} cx={x + Math.sin(rad + i) * 10} cy={y + Math.cos(rad + i) * 6} r="12" fill={awayCol} stroke="#FFFFFF" strokeWidth="2" />
            ))}
            {/* Active raider */}
            <circle cx={420 + Math.sin(rad * 1.8) * 130} cy={225 + Math.cos(rad * 2.4) * 55} r="15" fill={homeCol} stroke="#0C1210" strokeWidth="3" />
          </svg>
        );

      case 'kushti':
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <defs>
              <radialGradient id="clayPit" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#B86B35" />
                <stop offset="68%" stopColor="#8B451F" />
                <stop offset="100%" stopColor="#5C2B12" />
              </radialGradient>
            </defs>
            <rect width="800" height="450" fill="#1B120C" />
            {/* Courtyard border */}
            <rect x="65" y="45" width="670" height="360" rx="26" fill="#2A1C14" stroke="#78350F" strokeWidth="3" />
            {/* Clay circle */}
            <circle cx="400" cy="225" r="158" fill="url(#clayPit)" stroke="#D97706" strokeWidth="5" />
            <circle cx="400" cy="225" r="118" fill="none" stroke="#FDE68A" strokeOpacity="0.28" strokeDasharray="10 8" strokeWidth="2" />
            <circle cx="400" cy="225" r="34" fill="none" stroke="#FDE68A" strokeOpacity="0.35" strokeWidth="2" />
            {/* Subtle clay texture specks */}
            {Array.from({ length: 18 }).map((_, i) => (
              <circle
                key={i}
                cx={400 + Math.cos(i * 1.7) * (40 + (i % 5) * 22)}
                cy={225 + Math.sin(i * 2.3) * (35 + (i % 4) * 22)}
                r="2.2"
                fill="#451A03"
                opacity="0.45"
              />
            ))}
            {/* Pehlwans grappling */}
            <circle cx={382 + Math.sin(rad * 1.6) * 26} cy={225 + Math.cos(rad * 1.6) * 18} r="20" fill="#DC2626" stroke="#FEF3C7" strokeWidth="3" />
            <circle cx={418 + Math.sin(rad * 1.6) * 26} cy={225 + Math.cos(rad * 1.6) * 18} r="20" fill="#2563EB" stroke="#FEF3C7" strokeWidth="3" />
            {!compact && (
              <text x="400" y="392" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="600" letterSpacing="1.5">
                {match.kushti?.style.toUpperCase() || 'TRADITIONAL AKHADA CLAY PIT'}
              </text>
            )}
          </svg>
        );

      case 'curling':
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <rect width="800" height="450" fill="#0F172A" />
            {/* Ice sheet */}
            <rect x="110" y="35" width="580" height="380" rx="18" fill="#E8F3FA" stroke="#94A3B8" strokeWidth="4" />
            {/* Center & tee lines */}
            <line x1="400" y1="35" x2="400" y2="415" stroke="#64748B" strokeWidth="1.5" />
            <line x1="110" y1="225" x2="690" y2="225" stroke="#64748B" strokeWidth="1.5" />
            {/* Concentric House */}
            <circle cx="400" cy="225" r="145" fill="#1D4ED8" fillOpacity="0.9" />
            <circle cx="400" cy="225" r="98" fill="#FFFFFF" />
            <circle cx="400" cy="225" r="54" fill="#DC2626" />
            <circle cx="400" cy="225" r="18" fill="#FFFFFF" />
            {/* Live stones */}
            {(match.curling?.stones || [
              { side: 'home', x: 50, y: 49, inHouse: true },
              { side: 'away', x: 54, y: 44, inHouse: true },
              { side: 'home', x: 43, y: 58, inHouse: true },
            ]).map((st, idx) => {
              const cx = 180 + (st.x / 100) * 440;
              const cy = 60 + (st.y / 100) * 330;
              return (
                <g key={idx}>
                  <circle cx={cx} cy={cy} r="14" fill="#475569" stroke="#1E293B" strokeWidth="2.5" />
                  <circle cx={cx} cy={cy} r="9" fill={st.side === 'home' ? '#F5A623' : '#DC2626'} />
                  <line x1={cx - 4} y1={cy} x2={cx + 4} y2={cy} stroke="#FFFFFF" strokeWidth="2.5" />
                </g>
              );
            })}
            {!compact && (
              <text x="400" y="400" textAnchor="middle" fill="#1E293B" fontSize="13" fontWeight="700">
                END {match.curling?.end || 1} OF {match.curling?.totalEnds || 8} · HAMMER: {match.curling?.hammer === 'home' ? home?.shortName.toUpperCase() : away?.shortName.toUpperCase()}
              </text>
            )}
          </svg>
        );

      case 'hockey':
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <rect width="800" height="450" fill="#0E1726" />
            <rect x="60" y="55" width="680" height="340" rx="85" fill="#DCEAF4" stroke="#64748B" strokeWidth="5" />
            {/* Center red & blue lines */}
            <line x1="400" y1="55" x2="400" y2="395" stroke="#DC2626" strokeWidth="5" />
            <line x1="275" y1="55" x2="275" y2="395" stroke="#2563EB" strokeWidth="6" />
            <line x1="525" y1="55" x2="525" y2="395" stroke="#2563EB" strokeWidth="6" />
            {/* Faceoff circles */}
            <circle cx="400" cy="225" r="46" fill="none" stroke="#2563EB" strokeWidth="2.5" />
            {[[190, 145], [190, 305], [610, 145], [610, 305]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="36" fill="none" stroke="#DC2626" strokeWidth="2" />
            ))}
            {/* Goal creases */}
            <path d="M 105 190 A 35 35 0 0 1 105 260 Z" fill="#60A5FA" fillOpacity="0.55" stroke="#DC2626" strokeWidth="2" />
            <path d="M 695 190 A 35 35 0 0 0 695 260 Z" fill="#60A5FA" fillOpacity="0.55" stroke="#DC2626" strokeWidth="2" />
            {/* Power-play glow */}
            {match.hockey?.powerPlay && match.hockey.powerPlay !== 'none' && (
              <rect x="525" y="55" width="215" height="340" rx="70" fill="#F5A623" fillOpacity="0.14" />
            )}
            {/* Puck & skaters */}
            <circle cx={400 + Math.cos(rad * 2.1) * 190} cy={225 + Math.sin(rad * 1.4) * 90} r="6" fill="#0F172A" />
            <circle cx={290 + Math.sin(rad) * 80} cy={190 + Math.cos(rad) * 40} r="10" fill={homeCol} stroke="#0F172A" strokeWidth="2" />
            <circle cx={510 - Math.sin(rad) * 80} cy={250 - Math.cos(rad) * 40} r="10" fill={awayCol} stroke="#0F172A" strokeWidth="2" />
          </svg>
        );

      case 'kiorahi':
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <rect width="800" height="450" fill="#0B1F1E" />
            {/* Te Ao (Outer) */}
            <circle cx="400" cy="225" r="192" fill="#134E4A" stroke="#E2E8F0" strokeWidth="3" />
            {/* Te Roto (Water/Moat) */}
            <circle cx="400" cy="225" r="118" fill="#0F766E" stroke="#99F6E4" strokeDasharray="8 6" strokeWidth="2.5" />
            {/* Pawero (Safe zone) */}
            <circle cx="400" cy="225" r="62" fill="#1E293B" stroke="#F5A623" strokeWidth="3" />
            {/* Tupu (Central target) */}
            <circle cx="400" cy="225" r="18" fill="#F5A623" stroke="#FFFFFF" strokeWidth="2.5" />
            {/* 7 Pou markers */}
            {Array.from({ length: 7 }).map((_, i) => {
              const a = (i * (360 / 7) * Math.PI) / 180;
              return (
                <circle key={i} cx={400 + Math.cos(a) * 188} cy={225 + Math.sin(a) * 188} r="7" fill="#FDE68A" stroke="#0F172A" strokeWidth="2" />
              );
            })}
            {/* Te Ara bridge */}
            <rect x="208" y="213" width="130" height="24" fill="#F5A623" fillOpacity="0.22" stroke="#FDE68A" strokeWidth="1.5" />
            {/* Labels */}
            {!compact && (
              <>
                <text x="400" y="64" textAnchor="middle" fill="#E2E8F0" fontSize="13" fontWeight="700">TE AO</text>
                <text x="400" y="138" textAnchor="middle" fill="#99F6E4" fontSize="12" fontWeight="700">TE ROTO</text>
                <text x="400" y="185" textAnchor="middle" fill="#FDE68A" fontSize="11" fontWeight="700">PAWERO</text>
                <text x="400" y="229" textAnchor="middle" fill="#0C1210" fontSize="10" fontWeight="800">TUPU</text>
                <text x="272" y="229" textAnchor="middle" fill="#FEF3C7" fontSize="10" fontWeight="700">TE ARA</text>
              </>
            )}
            {/* Animated Kī ball & players */}
            <circle cx={400 + Math.cos(rad * 1.9) * 140} cy={225 + Math.sin(rad * 1.9) * 140} r="8" fill="#FFFFFF" stroke="#0C1210" strokeWidth="2" />
            <circle cx={400 + Math.cos(rad * 1.4) * 90} cy={225 + Math.sin(rad * 1.4) * 90} r="10" fill={homeCol} stroke="#FFFFFF" strokeWidth="2" />
            <circle cx={400 - Math.cos(rad * 1.1) * 155} cy={225 - Math.sin(rad * 1.1) * 155} r="10" fill={awayCol} stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        );

      case 'rodeo':
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <rect width="800" height="450" fill="#1C140F" />
            <ellipse cx="400" cy="225" rx="340" ry="175" fill="#7C4D2B" stroke="#E5C39C" strokeWidth="5" />
            <ellipse cx="400" cy="225" rx="280" ry="130" fill="none" stroke="#FDE68A" strokeOpacity="0.2" strokeDasharray="10 10" strokeWidth="2" />
            {/* Bucking chute */}
            <rect x="65" y="190" width="54" height="70" rx="6" fill="#451A03" stroke="#F5A623" strokeWidth="3" />
            {/* Ride clock gauge in center */}
            <circle cx="400" cy="225" r="88" fill="#0C1210" fillOpacity="0.72" stroke="#F5A623" strokeWidth="3" />
            <circle
              cx="400"
              cy="225"
              r="76"
              fill="none"
              stroke="#22C55E"
              strokeWidth="8"
              strokeDasharray={`${Math.min(1, (match.rodeo?.rideClock || 4.8) / 8) * 477} 477`}
              transform="rotate(-90 400 225)"
            />
            <text x="400" y="220" textAnchor="middle" fill="#FFFFFF" fontSize="38" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              {(match.rodeo?.rideClock || 6.4).toFixed(1)}s
            </text>
            <text x="400" y="250" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="700" letterSpacing="1.2">
              TARGET 8.0s
            </text>
            {!compact && (
              <text x="400" y="365" textAnchor="middle" fill="#FEF3C7" fontSize="14" fontWeight="700">
                {match.rodeo?.riderName || 'Wyatt Harlan'} · {match.rodeo?.stockName || 'Midnight Cinder'}
              </text>
            )}
          </svg>
        );

      case 'boatrace':
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <defs>
              <linearGradient id="waterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0C4A6E" />
                <stop offset="50%" stopColor="#0E7490" />
                <stop offset="100%" stopColor="#0F766E" />
              </linearGradient>
            </defs>
            <rect width="800" height="450" fill="url(#waterGrad)" />
            {[115, 225, 335].map((y, idx) => (
              <g key={idx}>
                <line x1="40" y1={y - 52} x2="760" y2={y - 52} stroke="#BAE6FD" strokeOpacity="0.32" strokeDasharray="14 10" strokeWidth="2" />
                {/* Longboat hull */}
                <g transform={`translate(${160 + ((phase * (1.2 + idx * 0.12)) % 440)}, ${y})`}>
                  <path d="M -90 0 Q 0 -18 110 0 Q 0 18 -90 0 Z" fill={idx === 0 ? homeCol : idx === 1 ? awayCol : '#E2E8F0'} stroke="#0C1210" strokeWidth="2" />
                  <line x1="-110" y1="0" x2="-155" y2="0" stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="4" />
                </g>
              </g>
            ))}
            <line x1="710" y1="40" x2="710" y2="410" stroke="#FDE047" strokeWidth="4" strokeDasharray="10 8" />
          </svg>
        );

      case 'rugby':
      case 'football_us':
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <rect width="800" height="450" fill="#0B2217" />
            <rect x="60" y="55" width="680" height="340" rx="10" fill="#185C37" stroke="#FFFFFF" strokeWidth="3" />
            {/* End zones */}
            <rect x="60" y="55" width="76" height="340" fill={homeCol} fillOpacity="0.3" />
            <rect x="664" y="55" width="76" height="340" fill={awayCol} fillOpacity="0.3" />
            {/* Yard/Metre lines */}
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={i} x1={136 + i * 66} y1="55" x2={136 + i * 66} y2="395" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="2" />
            ))}
            {/* Possession / Territory bar overlay */}
            <rect x="136" y="55" width={(match.possessionHome / 100) * 528} height="340" fill="#F5A623" fillOpacity="0.08" />
            {/* Ball & marker */}
            <circle cx={140 + (ballX / 100) * 520} cy={65 + (ballY / 100) * 320} r="10" fill="#FDE047" stroke="#0C1210" strokeWidth="2.5" />
          </svg>
        );

      case 'basketball':
      case 'netball':
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <rect width="800" height="450" fill="#1F1610" />
            <rect x="75" y="55" width="650" height="340" rx="8" fill={vType === 'netball' ? '#1E3A5F' : '#8C5A32'} stroke="#FFFFFF" strokeWidth="3" />
            <line x1="400" y1="55" x2="400" y2="395" stroke="#FFFFFF" strokeWidth="2.5" />
            <circle cx="400" cy="225" r="46" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
            {vType === 'netball' ? (
              <>
                <line x1="290" y1="55" x2="290" y2="395" stroke="#FFFFFF" strokeWidth="2" />
                <line x1="510" y1="55" x2="510" y2="395" stroke="#FFFFFF" strokeWidth="2" />
                <path d="M 75 155 A 70 70 0 0 1 75 295" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
                <path d="M 725 155 A 70 70 0 0 0 725 295" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
              </>
            ) : (
              <>
                <rect x="75" y="155" width="120" height="140" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
                <rect x="605" y="155" width="120" height="140" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
                <path d="M 75 100 A 150 150 0 0 1 75 350" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
                <path d="M 725 100 A 150 150 0 0 0 725 350" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
              </>
            )}
            <circle cx={110 + (ballX / 100) * 580} cy={80 + (ballY / 100) * 290} r="10" fill="#F97316" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        );

      default:
        return (
          <svg viewBox="0 0 800 450" className="w-full h-full">
            <defs>
              <radialGradient id="stdField" cx="50%" cy="50%" r="60%">
                <stop offset="0%" stopColor="#1D4D3B" />
                <stop offset="100%" stopColor="#0E261E" />
              </radialGradient>
            </defs>
            <rect width="800" height="450" fill="#0B1612" />
            <rect x="70" y="55" width="660" height="340" rx="14" fill="url(#stdField)" stroke="#E5E7EB" strokeOpacity="0.6" strokeWidth="3" />
            <line x1="400" y1="55" x2="400" y2="395" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="2" />
            <circle cx="400" cy="225" r="68" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="2" />
            <circle cx={130 + (ballX / 100) * 540} cy={85 + (ballY / 100) * 280} r="10" fill={homeCol} stroke="#FFFFFF" strokeWidth="2" />
            <circle cx={670 - (ballX / 100) * 540} cy={365 - (ballY / 100) * 280} r="10" fill={awayCol} stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        );
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0C1210]">
      {renderField()}
      {/* subtle vignette for scorebug legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/30" />
    </div>
  );
};
