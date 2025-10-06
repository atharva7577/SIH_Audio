import PrismBackground from "../components/prism.js";

const Home = () => {
  return (
    <PrismBackground>
      <div style={{ textAlign: "center", color: "white", paddingTop: "100px" }}>
        <h1 style={{ fontSize: "3rem" }}>🌈 Prism Background Working!</h1>
        <p>Animated gradient should be visible.</p>
      </div>
    </PrismBackground>
  );
};

export default Home;
