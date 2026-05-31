import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import MessageBubble from "./MessageBubble.vue";

const baseProps = {
  assistantKicker: "MRML Assistant",
  sourcesLabel: "参考来源",
  sourceToggleHint: "展开",
  sourceOpenLabel: "查看全文",
  disclaimer: "仅供参考",
};

describe("MessageBubble", () => {
  it("renders markdown images from assistant chat text", () => {
    const wrapper = mount(MessageBubble, {
      props: {
        ...baseProps,
        message: {
          id: "assistant-gs3",
          role: "assistant",
          text:
            "GS3 是一款新品，相较于 GS1，主要在三大核心模块上进行了升级。具体差异可参考以下图片：\n" +
            "- ![](http://localhost:8080/assets/s1/i/484989_16.jpg)\n" +
            "- ![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
        },
      },
    });

    expect(wrapper.find(".bubble-body").text()).toBe(
      "GS3 是一款新品，相较于 GS1，主要在三大核心模块上进行了升级。具体差异可参考以下图片：",
    );
    expect(wrapper.text()).not.toContain("![](");

    const images = wrapper.findAll("img.chat-media-image");
    expect(images).toHaveLength(2);
    expect(images[0].attributes("src")).toBe("http://localhost:8080/assets/s1/i/484989_16.jpg");
    expect(images[1].attributes("src")).toBe("http://localhost:8080/assets/s4/i/484989_16.jpg");
  });

  it("opens assistant images in a maximized preview on double click", async () => {
    const wrapper = mount(MessageBubble, {
      props: {
        ...baseProps,
        message: {
          id: "assistant-gs3",
          role: "assistant",
          text: "参考图片：![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
        },
      },
    });

    await wrapper.find("button.chat-media-button").trigger("click");

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);

    await wrapper.find("button.chat-media-button").trigger("dblclick");

    const preview = wrapper.find('[role="dialog"]');
    expect(preview.exists()).toBe(true);
    expect(preview.find("img.media-preview-image").attributes("src")).toBe(
      "http://localhost:8080/assets/s4/i/484989_16.jpg",
    );
  });

  it("renders markdown video media from assistant chat text", () => {
    const wrapper = mount(MessageBubble, {
      props: {
        ...baseProps,
        message: {
          id: "assistant-video",
          role: "assistant",
          text:
            "可参考下面的视频说明：\n" +
            "- ![](http://localhost:8080/assets/s4/v/guide.mp4)",
        },
      },
    });

    expect(wrapper.find(".bubble-body").text()).toBe("可参考下面的视频说明：");
    const videos = wrapper.findAll("video.chat-media-video");
    expect(videos).toHaveLength(1);
    expect(videos[0].attributes("src")).toBe("http://localhost:8080/assets/s4/v/guide.mp4");
    expect(videos[0].attributes("controls")).toBeDefined();
  });
});
