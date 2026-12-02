/** 앱 아이콘: 초록 배경 위 흰 십자가 (외부 폰트 없이 도형으로 그림) */
export default function AppIconImage({ size }: { size: number }) {
  const bar = size * 0.12;
  return (
    <div
      style={{
        width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center",
        background: "linear-gradient(135deg, #10b981, #047857)", position: "relative",
      }}
    >
      <div style={{ position: "absolute", width: bar, height: size * 0.56, top: size * 0.2, background: "white", borderRadius: bar / 3 }} />
      <div style={{ position: "absolute", width: size * 0.4, height: bar, top: size * 0.34, background: "white", borderRadius: bar / 3 }} />
    </div>
  );
}
