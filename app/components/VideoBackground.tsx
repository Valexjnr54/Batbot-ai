export default function VideoBackground() {
    return (
        <div className="video-wrapper">
            <video id="video-brain" muted loop >
                <source src="/videos/7020022_Brain_Science_3840x2160.mp4" type="video/mp4" />
            </video>
            <video id="video-circuit" muted loop>
                <source
                src="/videos/0_Technology_Circuit_Board_3840x2160.mp4"
                type="video/mp4"
                />
            </video>
            <div className="overlay"></div>
        </div>
    );
}