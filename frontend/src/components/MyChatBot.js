import ChatBot from "react-chatbotify";
import validator from "validator";
import React from "react";

const MyChatBot = () => {
  const getInitialState = () => ({
    isFetchingData: false,
    isDataFetched: false,
    isFetchingError: false,
  });

  let isValidUrl = false;

  const [dataProcessing, setDataProcessing] = React.useState(getInitialState());
  const [addedUrl, setAddedUrl] = React.useState("");

  function setData(data) {
    const newData = getInitialState();
    Object.keys(data).forEach((key) => {
      newData[key] = data[key];
    });
    setDataProcessing(newData);
  }

  async function fetchData(params) {
    try {
      const question = params.userInput || "";
      if (!question) {
        return "Pertanyaan tidak boleh kosong!";
      }
      const response = await fetch("http://localhost:3000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question,
        }),
      });
      const data = await response.json();
      return data.answer || "Oh tidak, saya tidak tahu harus berkata apa!";
    } catch (error) {
      return "Oh tidak, saya tidak tahu harus berkata apa!";
    }
  }

  /**
   * @param params
   * @returns {Promise<boolean>}
   */
  async function checkUrl(params) {
    try {
      const source = params.userInput;
      const response = await fetch("http://localhost:3000/check-url", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source,
        }),
      });
      const data = await response.json();
      return data.exists || false;
    } catch (error) {
      console.log(error)
      return false;
    }
  }

  /**
   * @param params
   * @returns {Promise<boolean>}
   */
  async function scrapeUrl(params) {
    try {
      const source = params.userInput;
      const response = await fetch("http://localhost:3000/scrape-url", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          source,
        }),
      });
      const data = await response.json();
      return data.success || false;
    } catch (error) {
      console.log(error)
      return false
    }
  }

  const flow = {
    start: {
      message: `Anda bisa bertanya apa saja kepada saya`,
      path: "loop",
    },
    fetching_data_message_start: {
      message: "Sedang menambahkan data...",
      path: "fetching_data",
      transition: 500,
      chatDisabled: true,
    },
    fetching_data: {
      message: async () => {
        const isDataExist = await checkUrl({ userInput: addedUrl });
        if (isDataExist) {
          return "Data sudah ada di database.";
        }
        const isDataAdded = await scrapeUrl({ userInput: addedUrl });
        if (!isDataAdded) {
          return "Data gagal ditambahkan ke database.";
        }
        setData({ isDataFetched: true });
        return "Data berhasil ditambahkan ke database.";
      },
      transition: 500,
      chatDisabled: true,
      path: "start"
    },
    loop: {
      message: async (params) => {
        const isUrlValid = validator.isURL(params.userInput);
        if (isUrlValid) {
            isValidUrl = isUrlValid;
            setAddedUrl(params.userInput);
            return "URL ditemukan !";
        }
        return fetchData(params);
      },
      transition: () => {
        return isValidUrl ? {duration: 500}: undefined;
      },
      path: () => {
        if (isValidUrl) {
            return "fetching_data_message_start";
        }
        return "loop";
      },
    },
  };
  return (
    <ChatBot
      settings={{
        general: {
          embedded: true,
        },
        chatHistory: {
          disabled: true,
        },
        header: {
          title: "Imam Fahrur Rofi",
          avatar: "https://avatars.githubusercontent.com/u/92277627?v=4",
        },
        notification: {
          disabled: true,
        },
        footer: {
          text: "",
          buttons: [],
        },
      }}
      flow={flow}
    />
  );
};

export default MyChatBot;
