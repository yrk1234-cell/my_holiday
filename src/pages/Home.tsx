/**
 * 首页
 * 概念展示 + 三步流程 + 价值主张 + CTA
 */
import { Link } from 'react-router-dom'
import { useReveal } from '@/hooks/useReveal'
import { Sparkles, ArrowRight, Wind, MapPin, Coffee } from 'lucide-react'

export default function Home() {
  useReveal<HTMLDivElement>()

  return (
    <div className="pt-[68px]">
      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-end text-white overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center scale-105"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(20,18,16,.45) 0%, rgba(20,18,16,.05) 35%, rgba(20,18,16,.78) 100%), url('https://console.enterprise.trae.cn/api/ide/v1/text_to_image?prompt=aerial%20view%20of%20a%20winding%20coastal%20road%20along%20turquoise%20sea%2C%20warm%20golden%20hour%20sunlight%2C%20a%20small%20car%20driving%2C%20lush%20green%20hills%2C%20cinematic%20travel%20photography%2C%20wide%20open%20space%2C%20freedom%20and%20escape%20mood&image_size=landscape_16_9')",
          }}
        />
        <div className="relative z-2 container w-full pb-[8vh]">
          <span className="inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-1.5 rounded-full bg-white/14 border border-white/28 backdrop-blur-sm mb-5">
            <span className="w-2 h-2 rounded-full bg-accent go-pulse" />
            GO · 把假期交给风，也交给 AI
          </span>
          <h1 className="text-[clamp(40px,7vw,92px)] leading-[1.02] tracking-tight font-extrabold max-w-[14ch] drop-shadow-lg">
            想去远一点的地方，
            <br />
            <span className="text-accent">先从一句话</span>开始。
          </h1>
          <p className="mt-5 text-lg max-w-[30ch] text-white/90">
            告诉 GO 你的时间、城市和心情，它会把散落的灵感，整理成一条可以真正抵达的路。
          </p>
          <div className="mt-8 flex gap-3.5 flex-wrap items-center">
            <Link to="/plan" className="btn-primary inline-flex items-center gap-2 text-base font-bold text-white bg-accent px-7 py-3.5 rounded-full shadow-glow hover:-translate-y-0.5 hover:bg-accent-deep transition-all">
              写下我的出发 <ArrowRight size={18} />
            </Link>
            <a href="#how" className="inline-flex items-center gap-2 text-base font-bold text-white px-7 py-3.5 rounded-full border border-white/45 hover:bg-white/10 hover:-translate-y-0.5 transition-all">
              看看旅程如何生长
            </a>
          </div>
        </div>
      </section>

      {/* 痛点 + 价值主张 */}
      <section className="py-20 md:py-28 bg-paper-2">
        <div className="container grid md:grid-cols-[1.1fr_1fr] gap-10 md:gap-16 items-center">
          <div className="reveal">
            <div className="text-[13px] font-extrabold tracking-[0.16em] uppercase text-accent mb-4">困在出发之前</div>
            <h2 className="text-4xl md:text-5xl font-extrabold leading-[1.1] tracking-tight max-w-[20ch]">
              心已经在路上，<br />人还停在搜索框里。
            </h2>
            <p className="mt-5 text-ink-soft text-lg max-w-[56ch]">
              灵感很多，答案很散。我们在笔记、地图、酒店和短视频之间反复横跳，像在一张没有尽头的清单里寻找假期。不是不想出发，只是缺少一个把心情翻译成路线的人。
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              {['年轻上班族', '大学生', '情侣出行', '朋友结伴', '周末短途游人群'].map((t) => (
                <span key={t} className="text-xs font-bold text-ink px-3 py-2 border border-ink/10 rounded-full bg-white/56">{t}</span>
              ))}
            </div>
          </div>
          <div className="reveal relative rounded-[22px] overflow-hidden aspect-[4/5] shadow-card"
            style={{ background: 'radial-gradient(circle at 16% 12%, rgba(31,199,182,.24), transparent 24%), radial-gradient(circle at 84% 82%, rgba(255,107,61,.18), transparent 28%), linear-gradient(145deg, #122838 0%, #f7efe2 100%)' }}
          >
            <div className="absolute inset-6 md:inset-7 rounded-4xl glass border border-white/40 overflow-hidden">
              <div className="absolute inset-0 opacity-40"
                style={{ backgroundImage: 'linear-gradient(90deg, rgba(13,34,48,.06) 1px, transparent 1px), linear-gradient(rgba(13,34,48,.06) 1px, transparent 1px)', backgroundSize: '28px 28px' }}
              />
              <div className="relative p-5 h-full flex flex-col">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-sm font-extrabold text-ink">行程草稿</div>
                  <div className="text-xs px-2.5 py-1 rounded-full bg-sun text-night font-bold">5+ App 漂流</div>
                </div>
                <div className="space-y-3 flex-1">
                  <div className="bg-white/80 rounded-2xl p-3 shadow-soft">
                    <div className="text-xs font-bold text-ink-soft mb-2">海边发呆 · 阿那亚</div>
                    <div className="h-2 rounded-full bg-gradient-to-r from-sea to-sea/10 mb-1.5" />
                    <div className="h-2 rounded-full bg-gradient-to-r from-accent to-accent/10 w-3/4 mb-1.5" />
                    <div className="h-2 rounded-full bg-gradient-to-r from-night to-night/10 w-5/6" />
                  </div>
                  <div className="bg-white/80 rounded-2xl p-3 shadow-soft">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin size={13} className="text-accent" />
                      <div className="text-xs font-bold text-ink-soft">地图标注 · 6 处</div>
                    </div>
                    <div className="h-16 rounded-xl bg-gradient-to-br from-sea/20 to-sun/20 relative overflow-hidden">
                      <div className="absolute left-[16%] top-1/2 w-3 h-3 rounded-full bg-white border-[3px] border-accent" />
                      <div className="absolute left-[62%] top-[34%] w-3 h-3 rounded-full bg-white border-[3px] border-sea" />
                      <div className="absolute right-[12%] top-[20%] w-3 h-3 rounded-full bg-white border-[3px] border-night" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 三步流程 */}
      <section id="how" className="py-20 md:py-28">
        <div className="container">
          <div className="flex justify-between items-end gap-10 flex-wrap mb-14">
            <div className="reveal">
              <div className="text-[13px] font-extrabold tracking-[0.16em] uppercase text-accent mb-4">把念头变成路</div>
              <h2 className="text-4xl md:text-5xl font-extrabold leading-[1.1] tracking-tight">
                一句心情，<br />长出一段旅程。
              </h2>
            </div>
            <p className="reveal text-ink-soft text-lg max-w-[56ch]">
              GO 会把时间、预算、距离和偏好放在同一张地图上，让周末短途游不再像一道选择题，而像一封已经写好的邀请函。
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { num: '1', title: '写下此刻的你', desc: '出发地、空闲时间、交通方式和想要的气氛，像写便签一样交给 GO。', tags: ['城市', '时间', '预算', '心情'], icon: <Wind size={20} /> },
              { num: '2', title: 'AI 替你辨认远方', desc: '它把距离、天气、景点、人流和预算揉在一起，筛出值得奔赴的方向。', tags: ['目的地', '路线', '停靠点'], icon: <Sparkles size={20} /> },
              { num: '3', title: '把路线装进口袋', desc: '行程、吃住、预算和地图标注一并生成，留下余地，也给出方向。', tags: ['行程诗笺', '吃住', '地图'], icon: <Coffee size={20} /> },
            ].map((s, i) => (
              <div key={s.num} className="reveal bg-white rounded-4xl p-7 border border-ink/10 hover:-translate-y-1.5 hover:shadow-card transition-all" style={{ transitionDelay: `${i * 80}ms` }}>
                <div className={`w-9 h-9 rounded-xl grid place-items-center mb-5 text-white ${i === 1 ? 'bg-accent' : 'bg-ink'}`}>{s.icon}</div>
                <h3 className="text-xl font-bold">{s.title}</h3>
                <p className="mt-2.5 text-ink-soft">{s.desc}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {s.tags.map((t) => <span key={t} className="text-xs font-semibold text-ink-soft bg-paper-2 px-2.5 py-1 rounded-full">{t}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 价值与商业 */}
      <section className="py-20 md:py-28 bg-ink text-paper">
        <div className="container">
          <div className="reveal">
            <div className="text-[13px] font-extrabold tracking-[0.16em] uppercase text-accent mb-4">GO 的意义</div>
            <h2 className="text-4xl md:text-5xl font-extrabold leading-[1.1] tracking-tight max-w-[20ch] text-white">
              让每一个短暂假期，<br />都拥有被认真安排的浪漫。
            </h2>
          </div>
          <div className="mt-14 grid md:grid-cols-2 gap-px bg-white/12 rounded-4xl overflow-hidden">
            <div className="reveal bg-ink p-8 md:p-12">
              <div className="text-5xl md:text-6xl font-extrabold tracking-tight text-accent leading-none">↓ 2h</div>
              <h3 className="mt-4 text-xl md:text-2xl font-bold">把时间还给风景</h3>
              <p className="mt-3 text-paper/66 text-base max-w-[40ch]">
                GO 把分散在各处的攻略、地图和预算，收束成一次清晰生成。少一点搜索，多一点真正走出去的时间。
              </p>
            </div>
            <div className="reveal bg-ink p-8 md:p-12">
              <div className="text-5xl md:text-6xl font-extrabold tracking-tight text-accent leading-none">∞</div>
              <h3 className="mt-4 text-xl md:text-2xl font-bold">从灵感走向抵达</h3>
              <p className="mt-3 text-paper/66 text-base max-w-[40ch]">
                未来可以连接酒店、门票、餐饮与本地生活，让一条被喜欢的路线，顺理成章地变成一次真实消费。
              </p>
              <div className="mt-7 flex flex-wrap gap-2 items-center">
                {['灵感', '住处', '门票', '餐食', '抵达'].map((t, i) => (
                  <span key={t} className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/8 border border-white/14">{t}</span>
                    {i < 4 && <span className="text-accent font-bold">→</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative text-white text-center py-24 md:py-32 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-fixed"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(20,18,16,.55), rgba(20,18,16,.55)), url('https://console.enterprise.trae.cn/api/ide/v1/text_to_image?prompt=young%20friends%20with%20backpacks%20standing%20on%20a%20mountain%20viewpoint%20at%20sunrise%2C%20arms%20raised%2C%20warm%20soft%20light%2C%20misty%20valley%20below%2C%20joyful%20travel%20freedom%2C%20cinematic%20wide%20shot&image_size=landscape_16_9')",
          }}
        />
        <div className="relative z-2 container">
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.05]">
            把犹豫留在原地，<span className="text-accent">让 GO 带你出门</span>。
          </h2>
          <p className="mt-5 mx-auto text-lg max-w-[38ch] text-white/88">
            告诉它你有多少时间，以及想要怎样的天气、街道和夜晚。
          </p>
          <div className="mt-8 flex gap-3.5 justify-center flex-wrap">
            <Link to="/plan" className="inline-flex items-center gap-2 text-base font-bold text-white bg-accent px-7 py-3.5 rounded-full shadow-glow hover:-translate-y-0.5 hover:bg-accent-deep transition-all">
              生成一封出发邀请 <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="inline-flex items-center gap-2 text-base font-bold text-white px-7 py-3.5 rounded-full border border-white/45 hover:bg-white/10 hover:-translate-y-0.5 transition-all">
              注册 / 登录
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-paper-2 py-10">
        <div className="container flex justify-between items-center flex-wrap gap-4">
          <div className="flex items-center gap-2.5 font-extrabold">
            <span className="w-[26px] h-[26px] rounded-[9px] bg-accent grid place-items-center text-white text-sm">✦</span>
            <span className="text-ink">GO · AI Travel Companion</span>
          </div>
          <small className="text-ink-soft">把散落的心愿，整理成一条发光的路 · Demo 演示</small>
        </div>
      </footer>
    </div>
  )
}
