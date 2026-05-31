import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MessageBubble } from "./MessageBubble";

const baseProps = {
  assistantKicker: "MRML Assistant",
  sourcesLabel: "参考来源",
  sourceToggleHint: "展开",
  sourceOpenLabel: "查看全文",
  disclaimer: "仅供参考",
};

describe("MessageBubble", () => {
  it("renders markdown images from assistant chat text", () => {
    const { container } = render(
      <MessageBubble
        {...baseProps}
        message={{
          id: "assistant-gs3",
          role: "assistant",
          text:
            "GS3 是一款新品，相较于 GS1，主要在三大核心模块上进行了升级。具体差异可参考以下图片：\n" +
            "- ![](http://localhost:8080/assets/s1/i/484989_16.jpg)\n" +
            "- ![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
        }}
      />,
    );

    expect(container.querySelector(".bubble-body")).toHaveTextContent(
      "GS3 是一款新品，相较于 GS1，主要在三大核心模块上进行了升级。具体差异可参考以下图片：",
    );
    expect(container).not.toHaveTextContent("![](");
    const images = container.querySelectorAll("img.chat-media-image");
    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute("src", "http://localhost:8080/assets/s1/i/484989_16.jpg");
    expect(images[1]).toHaveAttribute("src", "http://localhost:8080/assets/s4/i/484989_16.jpg");
  });

  it("opens assistant images in a maximized preview on double click", () => {
    const { container, queryByRole } = render(
      <MessageBubble
        {...baseProps}
        message={{
          id: "assistant-gs3",
          role: "assistant",
          text: "参考图片：![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
        }}
      />,
    );

    const mediaButton = container.querySelector("button.chat-media-button");
    expect(mediaButton).not.toBeNull();
    fireEvent.click(mediaButton!);
    expect(queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.doubleClick(mediaButton!);
    expect(queryByRole("dialog")).toBeInTheDocument();
    expect(container.querySelector("img.media-preview-image")).toHaveAttribute(
      "src",
      "http://localhost:8080/assets/s4/i/484989_16.jpg",
    );
  });

  it("renders markdown video media from assistant chat text", () => {
    const { container } = render(
      <MessageBubble
        {...baseProps}
        message={{
          id: "assistant-video",
          role: "assistant",
          text: "可参考下面的视频说明：\n- ![](http://localhost:8080/assets/s4/v/guide.mp4)",
        }}
      />,
    );

    expect(container.querySelector(".bubble-body")).toHaveTextContent("可参考下面的视频说明：");
    expect(container.querySelector("video.chat-media-video")).toHaveAttribute(
      "src",
      "http://localhost:8080/assets/s4/v/guide.mp4",
    );
    expect(container.querySelector("video.chat-media-video")).toHaveAttribute("controls");
  });
});
