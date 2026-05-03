"use client";

export function BackgroundEffects() {
  return (
    <>
      {/* Cyber Grid */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,200,255,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(0,200,255,0.03) 1px,transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      {/* Ambient Glow Orbs */}
      <div
        className="fixed pointer-events-none z-0 rounded-full"
        style={{
          width: "500px",
          height: "500px",
          top: "-150px",
          left: "-150px",
          background: "rgba(0,145,255,0.07)",
          filter: "blur(90px)",
        }}
      />
      <div
        className="fixed pointer-events-none z-0 rounded-full"
        style={{
          width: "700px",
          height: "700px",
          bottom: "-250px",
          right: "-250px",
          background: "rgba(124,58,237,0.06)",
          filter: "blur(100px)",
        }}
      />
    </>
  );
}
