# 이형욱 | Backend Developer Portfolio

React + TypeScript + Vite 기반의 정적 포트폴리오 사이트입니다. GitHub Pages에 배포하며 MoneySheet 운영 서버와 독립되어 있습니다.

## 로컬 실행
```sh
npm ci
npm run dev
npm run build
npm run preview
```

## 내용 관리
- `src/main.tsx`: 프로필, 프로젝트 데이터, 트러블슈팅, 기술 스택
- `src/styles.css`: 반응형 디자인과 테마
- `public/images`: 본인 프로필 및 프로젝트 로고 (공개 사용 범위 확인)
- `.github/workflows/deploy.yml`: CI 및 Pages 배포

`main` push 시 GitHub Actions가 타입 검사와 빌드를 실행하고 `dist`를 Pages에 배포합니다. GitHub 저장소 Settings → Pages → Build and deployment에서 GitHub Actions를 선택해야 합니다.

프로젝트 수치와 운영 사실은 실제 이력서·검증 기록으로 확인한 사항만 작성합니다. 개인 프로젝트 MoneySheet 개발·운영 전반은 Codex를 활용했음을 명시합니다.

