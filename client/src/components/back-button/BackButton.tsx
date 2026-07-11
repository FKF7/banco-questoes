import { useNavigate } from "react-router-dom";
import arrowBackIcon from "../../assets/arrowBack.png";
import "./BackButton.css";

type BackButtonProps = {
  to?: string;
  label?: string;
  title?: string;
  className?: string;
};

export function BackButton({
  to,
  label = "Voltar",
  title = "Voltar",
  className = "",
}: BackButtonProps) {
  const navigate = useNavigate();

  function handleClick() {
    if (to) {
      navigate(to);
      return;
    }

    navigate(-1);
  }

  return (
    <button
      type="button"
      className={`back-button ${className}`}
      onClick={handleClick}
      title={title}
      aria-label={label}
    >
      <img src={arrowBackIcon} alt="" className="back-button-icon" />
    </button>
  );
}