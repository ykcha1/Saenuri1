# 새누리 목장 앱 🌿

목장 식구들이 **가정별 기도제목**과 **월별 일정**을 함께 나누는 모바일 웹앱입니다.
링크로 접속하고 홈 화면에 추가하면 앱처럼 쓸 수 있습니다 (PWA).

## 1단계 기능

| 기능 | 내용 |
|---|---|
| 🔐 가입 | 이메일 가입 → **초대 코드** 입력 → 가정 선택(또는 새 가정 만들기). **첫 가입자가 자동으로 목자**가 됩니다 |
| 🙏 기도제목 | 가정 단위로 작성, 공개 범위(목장 전체 / 🔒 목자만), "기도했어요", 응원 댓글, 기도 응답 ✨ 표시, 가정별 모아보기 |
| 📅 일정 | 월 달력, 종류별 색 구분(목장모임·교회행사·생일·기타), 장소(네이버 지도 연결), 담당, 참석/미정/불참 응답, 멤버 생일 🎂 자동 표시 |
| 👥 더보기 | 내 정보·생일, 초대 코드 카톡 공유, (목자) 멤버 역할·가정 지정, 내보내기, 가정 관리, 초대 코드 재발급 |

### 권한

- 데이터는 **목장 멤버만** 볼 수 있습니다. DB의 행 단위 보안(RLS)이 막기 때문에 앱을 거치지 않고 접근해도 볼 수 없습니다.
- '목자만' 기도제목은 **작성한 가정 식구와 목자**만 볼 수 있습니다.
- 일정 등록·수정은 **목자**만 할 수 있습니다.

## 설치하기 (처음 한 번)

### 1. Supabase 프로젝트 만들기 (무료)
1. <https://supabase.com> 에 가입한 뒤 **New project**를 만듭니다 (Region: Northeast Asia (Seoul)).
2. **SQL Editor**에 `supabase/migrations/0001_phase1.sql` 내용을 통째로 붙여넣고 **Run**을 누릅니다.
3. **Authentication → Sign In / Providers → Email**에서
   - 가입 절차를 간단히 하려면 **Confirm email**을 끕니다 (권장: 초대 코드로 이미 막혀 있음).
   - 켜 두려면 **Authentication → URL Configuration**의 Site URL에 배포 주소를 넣으세요.
4. **Project Settings → API**에서 `Project URL`과 `anon public` 키를 복사합니다.

### 2. 배포 (Vercel, 무료)
1. <https://vercel.com> 에서 이 GitHub 저장소를 Import 합니다.
2. Environment Variables에 다음 두 값을 넣고 Deploy를 누릅니다.
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
3. 배포된 주소로 **목자님이 가장 먼저 가입**합니다 (첫 가입자가 목자가 됨).
   초대 코드는 SQL Editor에서 `select invite_code from settings;`로 확인합니다. 가입한 뒤에는 **더보기** 화면에서 볼 수 있습니다.
4. **더보기 → 초대 보내기**로 카톡 단체방에 링크와 코드를 공유합니다.

### 휴대폰 홈 화면에 추가
- **아이폰(Safari)**: 공유 버튼 → "홈 화면에 추가"
- **안드로이드(Chrome)**: 메뉴(⋮) → "홈 화면에 추가" 또는 "앱 설치"

## 개발

```bash
npm install
cp .env.example .env.local   # Supabase 값 입력
npm run dev                  # http://localhost:3000
```

Docker가 있으면 Supabase를 로컬에서 띄울 수 있습니다:
```bash
npx supabase start           # 출력된 API_URL / ANON_KEY 를 .env.local 에
npx supabase db reset        # 마이그레이션 다시 적용
```

### 구조
```
app/(auth)        로그인·회원가입
app/onboarding    초대 코드 → 가정 선택
app/(main)        홈 / prayers(기도) / calendar(일정) / more(더보기)
lib/              Supabase 클라이언트, 한국시간 날짜 도우미, 타입
supabase/migrations  DB 스키마 + 보안 정책
```

## 다음 단계
- **2단계**: 주일 설교(요약·영상·나눔 질문), 성경 말씀 공유
- **3단계**: 실시간 목장 채팅, 푸시 알림
- **4단계**: 말씀 카드 이미지, 기도 응답 통계, 생일 알림, 다크모드
