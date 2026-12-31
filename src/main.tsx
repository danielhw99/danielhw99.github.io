import React, {useState} from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

type CaseStudy = {title:string; problem:string; choice:string; verified:string; evidence?:string; evidenceLabel?:string; sourceUrl?:string; sourceLabel?:string};
type Project = {id:string;name:string;no:string;tag:string;period:string;role:string;description:string;image:string;color:string;stack:string[];highlights:string[];cases:CaseStudy[];links:{label:string;url:string}[];flow:string[]};
const projects:Project[]=[
{id:'moneysheet',name:'MoneySheet',no:'01',tag:'개인 프로젝트 · 운영 중 · AI 활용',period:'2026.10 – 현재',role:'요구사항·예산 정책 직접 설계, Codex를 활용한 개발·배포·운영',description:'고정지출과 가용 예산을 구분하는 월별 예산 관리 서비스.',image:'/images/moneysheet.png',color:'green',stack:['Java','Spring Boot','MySQL','Flyway','React','TypeScript','Docker Compose','Ubuntu','Caddy','GitHub Actions','GHCR'],highlights:['월별 예산 설정 및 고정지출·가용예산 분리','잔여 예산과 일일 가용 금액 자동 계산','지출 등록·조회·수정·삭제 및 월별 지출 관리','사용자 인증 및 계정 관리'],flow:['Web / PWA (React · TypeScript)','Caddy · HTTPS / API 리버스 프록시','Spring Boot · JPA','MySQL'],cases:[
{"title":"Idempotency Key를 활용한 중복 저장 방지","problem":"MoneySheet는 생활비를 관리하면서 느낀 불편을 해결하기 위해 직접 기획한 서비스입니다. 기존 가계부에서 고정지출과 실제로 사용할 수 있는 예산을 구분해 확인하기 어려웠기 때문에, 월별 예산의 계산 정책을 직접 정했습니다.\n\n이 서비스를 운영하면서, 서버가 저장을 완료했지만 브라우저가 성공 응답을 받지 못하는 상황을 검토했습니다. 같은 지출을 다시 저장하면 데이터베이스에 두 건이 기록될 수 있었습니다.","choice":"같은 날 같은 금액을 각각 지출하는 경우도 있기 때문에 입력 내용이 같다는 이유로 무조건 중복을 차단하면 안 됩니다. 새로운 지출과 기존 요청의 재시도를 구분하는 기준이 필요했습니다. Codex를 활용해 5개 생성 API에 Idempotency Key를 적용하고 사용자별 잠금과 처리 이력, 업무 데이터를 동일 트랜잭션에서 관리하도록 구현했습니다.","verified":"격리 환경에서 저장 응답을 유실시킨 뒤 동일 요청을 다시 보내는 방식으로 검증했습니다. 기존 방식에서는 두 건의 기록이 생성됐지만, 개선 후에는 하나의 기록만 남고 동일한 ID가 반환됐습니다. 사용자 화면의 성공 여부와 데이터베이스의 처리 상태가 항상 일치하지 않는다는 점을 확인했습니다.","evidence":"2건 → 1건 · 동일 ID 반환","evidenceLabel":"격리 MySQL 재현 결과","sourceUrl":"https://github.com/danielhw99/moneysheet/pull/42"},
{"title":"GROUP BY를 활용한 지급 합계 조회 최적화","problem":"기존 월 예산 조회는 고정지출 항목마다 지급 합계를 별도로 조회했습니다. 고정지출 항목 수가 늘어날수록 DB 조회 횟수와 왕복 시간이 늘어나는 구조였습니다.","choice":"항목별 합계를 반복 조회하는 대신 JPQL GROUP BY로 월 예산의 지급 합계를 일괄 조회하고, 결과를 항목 ID별로 매핑하도록 변경했습니다. 15개 항목의 지급 합계 쿼리가 15회에서 1회로 줄었습니다.","verified":"개발 MySQL에서 같은 15개 항목의 지급 합계를 동일 연결로 세 차례씩 비교했습니다. 기존 477·529·743ms에서 개선 후 47·10·15ms로 줄었으며, 세 차례 모두 계산 결과가 동일했습니다. 평균 조회 소요 시간은 583ms에서 24ms로 95.9% 감소했습니다. 네트워크 영향을 포함한 지급 합계 조회 구간의 실측으로, 운영 환경이나 전체 HTTP API 성능의 개선율은 아닙니다.","evidence":"15회 → 1회 · 583ms → 24ms (95.9% 감소)","evidenceLabel":"개발 DB 지급 합계 조회 · 3회 평균","sourceUrl":"https://github.com/danielhw99/moneysheet/pull/50"},
{"title":"동일 커밋의 반복 빌드 및 배포 이력 분석","problem":"MoneySheet를 운영하던 중 제가 새로 배포하지 않았는데 배포 완료 알림을 다시 받았습니다. 단순히 메일이 늦게 도착한 것인지, 실제로 동일한 코드가 다시 배포된 것인지 구분할 필요가 있었습니다.","choice":"배포 알림만으로는 서버에서 어떤 작업이 이루어졌는지 알기 어려웠습니다. Codex에 배포 기록과 서버의 실행 상태를 함께 조사하도록 요청했습니다. 커밋 SHA, Docker 이미지의 Digest, 컨테이너 실행 시각을 대조해 각 단계에서 실제로 변경된 내용을 확인했습니다.","verified":"동일한 Git SHA로 서로 다른 이미지가 세 번 빌드된 사실을 확인했습니다. 또한 이전 커밋 처리 이력이 되돌아가는 결함을 격리 환경에서 재현했습니다. 다만 실제 운영에서 중복 배포를 유발한 원인인지는 확정하지 못했습니다. 배포 결과뿐만 아니라 배포 실행을 결정한 조건과 이력도 추적할 수 있어야 한다고 생각했습니다."}],links:[{label:'서비스',url:'https://moneysheet.site/'},{label:'Backend GitHub',url:'https://github.com/danielhw99/moneysheet'},{label:'Frontend GitHub',url:'https://github.com/danielhw99/moneysheet_FE'}]},
{id:'freebridge',name:'FreeBridge',no:'02',tag:'5인 팀 프로젝트 · 백엔드 · AI 활용',period:'2026.01 – 2026.03',role:'마이페이지·CRM 및 고용주 구독 API',description:'프리랜서 매칭 및 CRM 서비스.',image:'/images/freebridge.png',color:'blue',stack:['Java','Spring Boot','JPA','MariaDB','Redis'],highlights:['프리랜서·고용주 프로필 및 이력서 REST API 설계·개발','리뷰 평점·프로젝트 통계 기반 CRM 알림 및 행동 유도 배너','결제 도메인에 검증 요청 후 성공 시 고용주 구독 등급 업그레이드','JPQL·Projection을 활용한 데이터 조회 및 단위 테스트 작성'],flow:['MyPage API','도메인 조회 인터페이스','CRM 조건 판단','프로필 DTO'],cases:[{"title":"도메인 조회 인터페이스 기반 CRM 데이터 연동","problem":"프리랜서와 고용주에게 필요한 활동 현황과 개인화된 안내를 마이페이지에서 함께 제공해야 했습니다. 사용자 정보, 리뷰 평가, 프로젝트 통계가 각각 다른 도메인에서 관리되고 있었기 때문에 조회 경로를 구분할 필요가 있었습니다.","choice":"마이페이지 서비스에서 사용자·리뷰 조회 인터페이스와 프로젝트 통계 서비스를 호출해 필요한 데이터를 가져오고 프로필 DTO로 통합하도록 구성했습니다. 예를 들어 완료 프로젝트가 2건 이상이고 평균 평점이 4.0 이상이면 단가 인상을 추천하는 CRM 알림을 전달하도록 구현했습니다. 프리랜서 검색에는 JPQL을, 리뷰 항목별 평균 집계에는 Native SQL과 Projection을 사용했습니다.","verified":"서비스에서 CRM 알림 조건을 판단해 프로필 응답에 포함하는 코드와 조회 인터페이스를 확인했습니다. 고용주 AI 분석 오류 시 안내 문구와 빈 키워드 목록을 반환하는 예외 처리의 단위 테스트를 작성했습니다."},{"title":"결제 검증 요청 및 구독 등급 업그레이드","problem":"고용주 구독 기능을 개발하던 중 PortOne 정기결제 채널 계약의 제약으로 로컬에서 billingKey 발급에 실패했습니다. 이에 따라 paymentId 기반 단건 결제 방식으로 전환했습니다.","choice":"저는 구독 서비스에서 paymentId를 받아 결제 도메인에 검증을 요청하고, 성공 결과가 반환된 경우에만 구독 등급을 업그레이드하도록 변경했습니다.","verified":"Mockito 기반 구독 등급 변경 테스트를 작성했으며, PR #210에 빌드 성공 기록이 있습니다. 실제 결제 완료와 전체 테스트 통과 여부는 확인되지 않았습니다.","sourceUrl":"https://github.com/20250918-beyond-SW-Camp-21th/beyond-SW-21th-Final-4team-BE/pull/210"}],links:[{label:'Backend GitHub',url:'https://github.com/20250918-beyond-SW-Camp-21th/beyond-SW-21th-Final-4team-BE'}]},
{id:'chagok',name:'Chagok',no:'03',tag:'5인 팀 프로젝트 · 백엔드',period:'2025.11 – 2025.12',role:'Reservation Service 백엔드',description:'MSA 기반 주차 예약 플랫폼.',image:'/images/chagok.png',color:'sand',stack:['Java','Spring Boot','JPA','OpenFeign','MariaDB'],highlights:['예약 생성·조회·시작·종료 REST API','취소되지 않은 기존 예약과의 시간 겹침 검사 및 JPA 트랜잭션 처리','OpenFeign을 통한 주차장 정보 조회','결제·리뷰 서비스용 예약 정보 DTO 및 API 제공'],flow:['Parking API · OpenFeign','Reservation API · 시간 검증','JPA / MariaDB'],cases:[{"title":"MSA 환경의 예약·결제 연동 오류 분석","problem":"Chagok은 주차장 예약부터 이용, 결제, 리뷰까지 여러 서비스가 연결되는 MSA 기반 프로젝트입니다. 저는 예약 서비스의 백엔드를 담당했으며, OpenFeign을 통해 주차장 정보를 받아 예약을 처리하고 결제 서비스에 필요한 정보를 제공했습니다. 개발 과정에서 예약 이후 결제가 정상적으로 진행되지 않는 문제가 발생했습니다.","choice":"오류가 결제 단계에서 나타났지만 결제 서비스만 확인해서는 원인을 특정하기 어려웠습니다. 예약과 결제에 필요한 정보가 여러 서비스를 거쳐 전달되기 때문에, 화면 공유와 공동 디버깅을 통해 주차·예약·결제 서비스의 호출 과정과 변경 사항을 함께 확인했습니다. 예약 서비스에서 주차장 API의 응답 본문과 성공 여부, 데이터 존재 여부를 단계별로 확인한 뒤 결제용 DTO에 주차장명과 기본요금을 전달하도록 수정했습니다.","verified":"팀원과 호출 흐름을 추적해 주차 도메인의 함수 변경이 예약·결제 간 정보 전달에 영향을 준 것을 확인했습니다. 수정 후 예약부터 결제까지 다시 진행해 정상 동작을 수동으로 확인했습니다. 정량적 E2E 테스트 보고서나 실제 금융 거래 완료 기록은 확인하지 못했습니다. 여러 서비스가 연결된 환경에서는 오류가 발생한 위치와 원인이 다를 수 있기 때문에 담당자 간에 API 계약과 변경 사항을 공유하는 일이 중요하다는 점을 경험했습니다.","sourceUrl":"https://github.com/20250918-beyond-SW-Camp-21th/beyond-SW-21th-second-1team/commit/7641e88e894f53bb58de563ddd324812663ba708","sourceLabel":"관련 GitHub 커밋"}],links:[{label:'Backend GitHub',url:'https://github.com/20250918-beyond-SW-Camp-21th/beyond-SW-21th-second-1team'}]}
];
const links={github:'https://github.com/danielhw99',velog:'https://velog.io/@danielhw99/posts',resume:'https://dull-revolve-bfe.notion.site/_-30ff80e55e70807286bcf78af634e399'};
function External({href,children,className=''}:{href:string;children:React.ReactNode;className?:string}){return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children}<span aria-hidden="true">↗</span></a>}
function Heading({kicker,title,description}:{kicker:string;title:string;description?:string}){return <div className="section-heading"><p className="eyebrow">{kicker}</p><h2>{title}</h2>{description&&<p className="subtext">{description}</p>}</div>}
function ProjectDetails({project}:{project:Project}){return <article id={project.id} className="project-detail">
<div className="detail-top"><div className={"detail-image "+project.color}><img src={project.image} alt={project.name+" 로고"}/></div><div><p className="eyebrow">PROJECT {project.no} / {project.tag}</p><h3>{project.name}</h3><p className="detail-role">{project.period} · {project.role}</p><p className="detail-description">{project.description}</p></div></div>
<div className="detail-grid"><div><h4>주요 개발 기능</h4><ul>{project.highlights.map(v=><li key={v}>{v}</li>)}</ul></div><div><h4>기술 구조 <small>개념도</small></h4><div className="flow">{project.flow.map((v,i)=><React.Fragment key={v}>{i>0&&<span aria-hidden="true" className="flow-arrow">→</span>}<div>{v}</div></React.Fragment>)}</div>{project.id==='moneysheet'&&<p className="detail-role">배포: GitHub Actions → Docker 이미지 빌드 → GHCR → 개인 Ubuntu 서버의 Docker Compose</p>}{project.id==='chagok'&&<p className="detail-role">예약 정보 API → Payment / Review (각 용도별 DTO 제공)</p>}<div className="tags">{project.stack.map(v=><span key={v}>{v}</span>)}</div></div></div>
<div className="cases"><h4>문제 해결 및 기술적 고민</h4>{project.cases.map((s,i)=><article key={s.title} className="case-article"><h5 className="case-title"><span className="case-no">0{i+1}</span>{s.title}</h5><div className="case-body">{[['배경과 문제',s.problem],['고민과 해결',s.choice],['검증 결과',s.verified]].map(([label,body])=><div key={label}><h6>{label}</h6>{body.split('\n\n').map((p,n)=><p key={n}>{p}</p>)}</div>)}{s.evidence&&<p className="case-result"><strong>{s.evidenceLabel??'격리 환경 재현 결과'}: {s.evidence}</strong></p>}{s.sourceUrl&&<p><External href={s.sourceUrl}>{s.sourceLabel??'관련 GitHub PR'}</External></p>}</div></article>)}</div>
<div className="actions">{project.links.map(x=><External key={x.url} href={x.url}>{x.label}</External>)}</div></article>}

type Page = 'about' | 'resume' | 'portfolio';
const pages: { id: Page; label: string }[] = [
  {id:'about', label:'소개'},
  {id:'resume', label:'이력서'},
  {id:'portfolio', label:'포트폴리오'},
];
function currentPage(): Page {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (path === '/about') return 'about';
  if (path === '/resume') return 'resume';
  if (!path && window.location.hash === '#about') return 'about';
  if (!path && window.location.hash === '#skills') return 'resume';
  return 'portfolio';
}
function App(){
  const page=currentPage();
  const [dark,setDark]=useState(()=>localStorage.getItem('portfolio-theme')==='dark');
  React.useEffect(()=>{
    document.documentElement.dataset.theme=dark?'dark':'light';
    localStorage.setItem('portfolio-theme',dark?'dark':'light');
  },[dark]);
  React.useEffect(()=>{
    document.title=pages.find(p=>p.id===page)!.label+' | 이형욱 · Backend Developer';
    if (window.location.hash) requestAnimationFrame(()=>document.getElementById(window.location.hash.slice(1))?.scrollIntoView());
  },[page]);
  return <>
    <header className="header"><div className="nav">
      <a href="/" className="brand"><span>danielhw99</span></a>
      <nav aria-label="페이지 메뉴">{pages.map(p=><a key={p.id} href={'/'+p.id+'/'} aria-current={page===p.id?'page':undefined}>{p.label}</a>)}</nav>
      <button className="theme" aria-label={dark?'밝은 테마':'어두운 테마'} onClick={()=>setDark(v=>!v)}>{dark?'☀':'☾'}</button>
    </div></header>
    <main id="home" className="container">
{page==='about' && <>
<section className="hero"><div className="hero-copy"><p className="eyebrow">JUNIOR BACKEND DEVELOPER</p><h1>이형욱</h1><p className="identity">HYUNG WOOK LEE</p><p className="lead">Java · Spring Boot · SQL · REST API<br/>사용자의 불편함을 개선하고 시스템 고도화에 기여하는 백엔드 엔지니어 이형욱입니다.</p><div className="hero-actions"><a href="/portfolio/#projects" className="primary">프로젝트 보기 <span>↓</span></a><External href={links.github} className="secondary">GitHub</External><a href="/resume/" className="secondary">이력서</a></div></div></section>
<section id="about"><Heading kicker="ABOUT" title="About me"/><div className="about-grid"><p className="about-note">대학 졸업 후 요구사항을 설계하고 서비스를 직접 운영하는 과정까지 경험하고 싶어 부트캠프에 참여했습니다. Java와 Spring Boot를 중심으로 팀 프로젝트에서 API 설계와 서비스 연동을 경험했고, 현재는 개인 서비스를 운영하고 있습니다.</p><p className="about-note">AI 도구를 활용하면서 혼자서는 시도하기 어려웠던 기능까지 구현하고 운영할 수 있었습니다. 그러나 서비스를 운영하다 보니 코드가 어떤 원리로 동작하는지 스스로 이해하고 설명하는 일도 중요하다고 느꼈습니다. 그래서 기능을 완성하는 것에 그치지 않고, 해당 기술을 선택한 이유와 다른 방법, 실제로 기대한 결과가 나왔는지를 하나씩 확인하며 공부하고 있습니다.</p><h3 className="profile-heading">현재 하고 있는 일</h3><p className="about-note">현재는 개인 서비스 MoneySheet를 운영하면서 오류 모니터링, 테스트, 데이터 정합성 및 배포 안정성을 점검하고 있습니다. Java, Spring Boot, SQL과 CS 기본기를 다시 정리하고, 팀 프로젝트에서 직접 작성했던 API의 호출 흐름을 분석하고 있습니다. 배운 기술과 실험 과정은 Velog 기술 블로그에 기록하고 있습니다.</p></div></section>

<section id="experience">
  <Heading kicker="DEVELOPMENT EXPERIENCE" title="개발 경험"/>
  <article className="resume-project">
    <div className="resume-project-heading"><h3>개인 서비스 개발 및 운영 · MoneySheet</h3><span>2026.10 – 현재</span></div>
    <p>생활비 관리 과정에서 고정지출과 가용 예산을 구분하고 싶어 월별 예산 관리 서비스를 기획했습니다. 요구사항과 예산 정책을 직접 설계하고 Codex를 활용해 Spring Boot와 MySQL 기반 서비스를 구현해 개인 Ubuntu 서버에 배포하고 운영하고 있습니다.</p>
    <p>동일 요청의 중복 저장 방지, 고정지출 지급 합계 조회 최적화, DB 마이그레이션 전후 데이터 정합성 검증 등을 경험했습니다. 개발 및 운영 과정에서 테스트와 로그를 확인하며 개선 효과를 검증하고 있습니다.</p>
    <a href="/portfolio/#moneysheet">MoneySheet 개발 경험 보기 →</a>
  </article>
  <article className="resume-project">
    <div className="resume-project-heading"><h3>팀 프로젝트 · FreeBridge</h3><span>2026.01 – 2026.03</span></div>
    <p>프리랜서 매칭 서비스에서 마이페이지와 CRM 알림, 고용주 구독 API를 담당했습니다. 도메인별 조회 인터페이스를 통해 필요한 데이터를 모으고 CRM 조건을 판단하는 기능을 개발했습니다. 결제 검증 결과를 받아 구독 등급을 업그레이드하는 과정도 구현했습니다.</p>
    <a href="/portfolio/#freebridge">FreeBridge 개발 경험 보기 →</a>
  </article>
  <article className="resume-project">
    <div className="resume-project-heading"><h3>MSA 기반 팀 프로젝트 · Chagok</h3><span>2025.11 – 2025.12</span></div>
    <p>주차 예약 서비스에서 예약 생성·조회·시작·종료 API와 예약 시간 중복 검증을 담당했습니다. OpenFeign을 활용한 주차장 정보 조회 및 결제·리뷰 서비스에 필요한 예약 정보를 제공하는 API를 개발했습니다. 여러 서비스가 연결된 과정에서 발생한 연동 오류를 팀과 함께 분석했습니다.</p>
    <a href="/portfolio/#chagok">Chagok 개발 경험 보기 →</a>
  </article>
  <article className="resume-project">
    <div className="resume-project-heading"><h3>컴파일러 최적화 자동화 · 캡스톤 프로젝트</h3><span>2024.03 – 2024.12</span></div>
    <p>LLVM과 CompilerGym을 활용한 컴파일러 최적화 자동화 프로젝트를 수행했습니다. 실행 환경을 구성하고 최적화 탐색 실험과 결과 분석을 경험했습니다.</p>
  </article>
</section>
<section id="contact" className="contact"><p className="eyebrow">CONTACT</p><h2>Contact</h2><div className="contact-links"><a href="mailto:danielhw99@gmail.com">danielhw99@gmail.com</a><External href={links.github}>GitHub</External><External href={links.velog}>Velog</External><External href={links.resume}>Notion 이력서</External></div></section>
</>}
      {page==='resume' && <>
  <section className="hero page-intro resume-intro">
    <p className="eyebrow">RESUME</p><h1>이형욱</h1><p className="identity">HYUNG WOOK LEE · Junior Backend Developer</p>
    <div className="contact-links"><a href="mailto:danielhw99@gmail.com">danielhw99@gmail.com</a><External href={links.github}>GitHub</External><External href={links.velog}>Velog</External><External href={links.resume}>Notion 이력서</External></div>
  </section>
  <section id="strengths"><Heading kicker="STRENGTHS" title="핵심 역량"/>
    <ul className="resume-bullets">
      <li><strong>백엔드 API 설계 및 구현</strong> · Java, Spring Boot, JPA 기반 REST API 및 도메인 간 연동</li>
      <li><strong>데이터 정합성 및 성능 개선</strong> · 동일 요청 중복 저장 방지, 집계 쿼리 개선, 트랜잭션 검증</li>
      <li><strong>서비스 배포 및 운영</strong> · 개인 Ubuntu 서버와 Docker Compose, GitHub Actions 기반 운영 경험</li>
      <li><strong>AI 활용과 검증</strong> · 요구사항·서비스 정책 직접 설계, 구현 결과 확인, 테스트 및 오류 모니터링</li>
    </ul>
  </section>
  <section id="work-experience"><Heading kicker="EXPERIENCE" title="경험"/>
    <div className="timeline"><div><span>2026.10 – 현재</span><strong>MoneySheet 개인 서비스 개발·운영</strong><p>월별 예산 서비스 기획, 요구사항·정책 설계, Codex를 활용한 구현·배포·운영 및 검증</p></div>
    <div><span>2025.09 – 2026.03</span><strong>한화시스템 BEYOND SW 21기</strong><p>FreeBridge·Chagok 백엔드 개발 및 서비스 간 API 연동</p></div></div>
  </section>
<section id="skills"><Heading kicker="SKILLS" title="기술"/><div className="skill-grid">{[['Backend',['Java','Spring Boot','JPA','REST API']],['Data',['MySQL','Redis','MariaDB','SQL']],['DevOps',['Docker','Linux','GitHub Actions','Jenkins']],['Collaboration',['Git','GitHub','Jira','Swagger']]].map(([title,items])=><div className="skill" key={title as string}><h3>{title}</h3><div className="tags">{(items as string[]).map(s=><span key={s}>{s}</span>)}</div></div>)}</div></section>

  <section id="education"><Heading kicker="EDUCATION" title="학력 및 교육"/>
    <div className="timeline"><div><span>2018.03 – 2025.08</span><strong>한양대학교 컴퓨터소프트웨어학부</strong><p>학사 졸업</p></div>
    <div><span>2025.09 – 2026.03</span><strong>한화시스템 BEYOND SW 21기</strong><p>960시간 · Java, Spring Boot, DB, Linux, Docker, Jenkins</p></div></div>
  </section>
  <section id="certifications"><Heading kicker="CERTIFICATIONS" title="자격증"/>
    <div className="timeline"><div><span>2026.12</span><strong>정보처리기사</strong><p>한국산업인력공단</p></div></div>
  </section>
<section id="resume-projects"><Heading kicker="PROJECTS" title="프로젝트"/>
          {projects.map(p=><article key={p.id} className="resume-project">
            <div className="resume-project-heading"><h3><a href={'/portfolio/#'+p.id}>{p.name}</a></h3><span>{p.period}</span></div>
            <p className="detail-role">{p.tag} · {p.role}</p><p>{p.description}</p>
            <ul>{p.highlights.map(h=><li key={h}>{h}</li>)}</ul>
            <div className="tags">{p.stack.map(s=><span key={s}>{s}</span>)}</div>
            <div className="actions">{p.links.map(x=><External key={x.url} href={x.url}>{x.label}</External>)}</div>
          </article>)}
        <article className="resume-project"><div className="resume-project-heading"><h3>Compiler Optimization Automation</h3><span>2024.03 – 2024.12</span></div><p className="detail-role">캡스톤 프로젝트</p><p>LLVM과 CompilerGym을 활용한 최적화 탐색 실험 및 결과 분석.</p></article>
</section>
      </>}
      {page==='portfolio' && <>
        <section className="hero page-intro"><p className="eyebrow">PORTFOLIO</p><h1>포트폴리오</h1><p className="lead">안녕하세요. 사용자의 불편함을 개선하고 시스템 고도화에 기여하는 백엔드 개발자 이형욱입니다.</p><p className="about-note">Java와 Spring Boot를 주요 스택으로 사용하며, 팀 프로젝트의 API 설계·연동과 개인 서비스의 개발·배포·운영을 경험했습니다.</p><div className="hero-actions"><a href="/about/">소개</a><a href="/resume/">이력서</a><External href={links.github}>GitHub</External></div></section><section id="portfolio-profile"><h3 className="profile-heading">프로필</h3><div className="profile-row"><div className="hero-photo"><img src="/images/profile.png" alt="이형욱 프로필 사진"/></div><div className="profile-links"><strong>이형욱</strong><span>HYUNG WOOK LEE · Junior Backend Developer</span><span>Email: <a href="mailto:danielhw99@gmail.com">danielhw99@gmail.com</a></span><span>GitHub: <External href={links.github}>@danielhw99</External></span><span><External href={links.velog}>Velog</External> · <External href={links.resume}>Notion 이력서</External></span></div></div></section>
<section id="projects"><Heading kicker="PROJECTS" title="Featured projects"/><ul className="project-index">{projects.map(p=><li key={p.id}><a href={'#'+p.id}>{p.name}</a><span> · {p.description}</span></li>)}</ul>{projects.map(p=><ProjectDetails key={p.id} project={p}/>)}<article className="project-detail"><p className="eyebrow">ADDITIONAL PROJECT</p><h3>Compiler Optimization Automation</h3><p className="detail-role">2024.03 – 2024.12 · 캡스톤 프로젝트</p><p>LLVM 및 CompilerGym을 활용한 컴파일러 최적화 자동화 캡스톤 프로젝트입니다. 실행 환경을 구성하고 최적화 탐색 실험 및 결과 분석을 수행했습니다.</p></article></section>
<section id="ai"><Heading kicker="AI" title="AI 활용 및 구현 결과 검증"/><p className="about-note">AI를 적극적으로 활용하되 서비스 정책을 직접 정의하고, 구현 결과를 검증하는 과정을 중요하게 생각합니다.</p><h3 className="profile-heading">AI 활용 과정</h3><div className="skill-grid"><div className="skill"><h3>01. 요구사항 정의</h3><span>서비스 정책과 예외 조건을 직접 정리합니다.</span></div><div className="skill"><h3>02. 구현</h3><span>Codex에 요구사항과 코드 맥락을 전달해 구현합니다.</span></div><div className="skill"><h3>03. 검증</h3><span>변경된 코드와 기대 결과를 확인하고 단위·통합·회귀 테스트 및 오류 재현을 진행합니다.</span></div><div className="skill"><h3>04. 운영 개선</h3><span>서비스 상태와 로그, 배포 이력을 비교하여 문제 원인을 조사하고 개선합니다.</span></div></div><p className="about-note" style={{marginTop:22}}>MoneySheet에서는 요구사항과 예산 정책을 직접 설계하고 Codex를 활용해 개발·배포·운영을 진행했습니다. FreeBridge에서는 프론트엔드 구현 및 API 연동 과정에 AI를 활용했습니다.</p></section>
<section id="contact" className="contact"><p className="eyebrow">CONTACT</p><h2>Contact</h2><div className="contact-links"><a href="mailto:danielhw99@gmail.com">danielhw99@gmail.com</a><External href={links.github}>GitHub</External><External href={links.velog}>Velog</External><External href={links.resume}>Notion 이력서</External></div></section>
      </>}
    </main>
    <footer className="footer">© 2026 이형욱 · Backend Developer <a href="#home">맨 위로 ↑</a></footer>
  </>;
}
createRoot(document.getElementById('root')!).render(<App/>);