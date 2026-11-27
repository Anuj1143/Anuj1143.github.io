/* Original cartoon of Anuj coding (hand-drawn SVG, ~4 KB). One source file,
   src/assets/avatar.svg, is used here inline (so CSS can animate its parts)
   and is also rendered to public/og.png for link previews. */
import svg from "../assets/avatar.svg?raw";
import "./Avatar.css";

export default function Avatar({ className = "" }) {
  return <div className={`avatar ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
