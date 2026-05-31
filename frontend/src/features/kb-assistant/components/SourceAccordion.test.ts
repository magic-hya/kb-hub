import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import SourceAccordion from "./SourceAccordion.vue";

describe("SourceAccordion", () => {
  it("renders the source title and full content", () => {
    const wrapper = mount(SourceAccordion, {
      props: {
        source: {
          id: "source-gs3",
          title: "GS3区别",
          content: "完整召回文档内容\n![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
          snippet: "截断摘要",
        },
        toggleHint: "展开摘录",
        openLabel: "完整文章",
      },
    });

    expect(wrapper.find(".source-summary-title").text()).toBe("GS3区别");
    expect(wrapper.find(".source-snippet-text").text()).toBe("完整召回文档内容");
    expect(wrapper.find("img.source-media-image").attributes("src")).toBe(
      "http://localhost:8080/assets/s4/i/484989_16.jpg",
    );
  });

  it("normalizes legacy sources whose content still includes a markdown heading", () => {
    const wrapper = mount(SourceAccordion, {
      props: {
        source: {
          id: "source-faq",
          title: "faq",
          snippet:
            "# GS3区别\n" +
            "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n" +
            "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~",
        },
        toggleHint: "展开摘录",
        openLabel: "完整文章",
      },
    });

    expect(wrapper.find(".source-summary-title").text()).toBe("GS3区别");
    expect(wrapper.find(".source-snippet--full").text()).toBe(
      "【常见问法】GS3和GS1有什么区别？/新品有什么不同？/和GS1有什么不同？/GS3有什么区别吗\n" +
        "【解答】您好，主要是三大核心模块升级哦，您可参考图片哦~",
    );
  });

  it("normalizes single-line legacy sources whose content still includes a markdown heading", () => {
    const wrapper = mount(SourceAccordion, {
      props: {
        source: {
          id: "source-icgm",
          title: "faq",
          snippet:
            "# ICGM标准 【常见问法】GS3是否达到了ICGM的标准呢？ " +
            "【解答】 您好，2025年EASD（欧洲糖尿病研究学会）学术大会上公布的一项可行性研究报告显示，" +
            "GS3的核心指标全面达到 iCGM国际标准哦~",
        },
        toggleHint: "展开摘录",
        openLabel: "完整文章",
      },
    });

    expect(wrapper.find(".source-summary-title").text()).toBe("ICGM标准");
    expect(wrapper.find(".source-snippet-text").text()).toBe(
      "【常见问法】GS3是否达到了ICGM的标准呢？ " +
        "【解答】 您好，2025年EASD（欧洲糖尿病研究学会）学术大会上公布的一项可行性研究报告显示，" +
        "GS3的核心指标全面达到 iCGM国际标准哦~",
    );
  });

  it("renders markdown image and video media while clamping text preview", () => {
    const wrapper = mount(SourceAccordion, {
      props: {
        source: {
          id: "source-media",
          title: "GS3区别",
          content:
            "- GS3 is a new product with three core module upgrades compared to GS1.\n" +
            "- Its sensor dimensions are 24.8 mm x 17.8 mm x 2.9 mm.\n" +
            "- For visual reference, please check the image: ![](http://localhost:8080/assets/s4/i/484989_16.jpg) or ![](http://localhost:8080/assets/s1/i/484989_16.jpg).\n" +
            "- Video guide: ![](http://localhost:8080/assets/s4/v/guide.mp4)",
        },
        toggleHint: "展开摘录",
        openLabel: "完整文章",
      },
    });

    const snippet = wrapper.find(".source-snippet--full");
    expect(snippet.find(".source-snippet-text").classes()).toContain("source-snippet-text--clamped");
    expect(snippet.text()).toContain("GS3 is a new product");
    expect(snippet.text()).not.toContain("![](");

    const images = wrapper.findAll("img.source-media-image");
    expect(images).toHaveLength(2);
    expect(images[0].attributes("src")).toBe("http://localhost:8080/assets/s4/i/484989_16.jpg");
    expect(images[1].attributes("src")).toBe("http://localhost:8080/assets/s1/i/484989_16.jpg");

    const videos = wrapper.findAll("video.source-media-video");
    expect(videos).toHaveLength(1);
    expect(videos[0].attributes("src")).toBe("http://localhost:8080/assets/s4/v/guide.mp4");
    expect(videos[0].attributes("controls")).toBeDefined();
  });

  it("opens source images in a maximized preview on double click", async () => {
    const wrapper = mount(SourceAccordion, {
      props: {
        source: {
          id: "source-gs3",
          title: "GS3区别",
          content: "完整召回文档内容\n![](http://localhost:8080/assets/s4/i/484989_16.jpg)",
        },
        toggleHint: "展开摘录",
        openLabel: "完整文章",
      },
    });

    await wrapper.find("button.source-media-button").trigger("click");

    expect(wrapper.find('[role="dialog"]').exists()).toBe(false);

    await wrapper.find("button.source-media-button").trigger("dblclick");

    const preview = wrapper.find('[role="dialog"]');
    expect(preview.exists()).toBe(true);
    expect(preview.find("img.media-preview-image").attributes("src")).toBe(
      "http://localhost:8080/assets/s4/i/484989_16.jpg",
    );
  });
});
