import React, { useContext } from "react";
//Initial State and Actions
interface appStateType {
  key: number;
  setKey: (value: number) => void;
  search: string;
  setSearch: (value: string) => void;
}
const initialState: appStateType = {
  key: 0,
  search: "",
  setSearch: function (): void {
    throw new Error("Function not implemented.");
  },

  setKey: function (): void {
    throw new Error("Function not implemented.");
  },
};
enum actions {
  SET_KEY = "SET_KEY",
  SET_SEARCH = "SET_SEARCH",
}

//Reducer to Handle Actions
const reducer = (state: appStateType, action: any) => {
  switch (action.type) {
    case actions.SET_KEY:
      return {
        ...state,
        key: action.value,
        search: action.value,
      };
    case actions.SET_SEARCH:
      return {
        ...state,
        search: action.value,
      };
    default:
      return state;
  }
};
const AppWrapperContext = React.createContext<appStateType>({
  ...initialState,
});
export const useAppState = () => useContext(AppWrapperContext);

export const AppWrapperProvidor = ({ children }: any) => {
  const [state, dispatch] = React.useReducer(reducer, initialState);

  const value: appStateType = {
    search: state.search,
    setSearch: (value) => {
      dispatch({
        type: actions.SET_SEARCH,
        value,
      });
    },
    key: state.key,
    setKey: (value) => {
      dispatch({
        type: actions.SET_KEY,
        value,
      });
    },
  };

  return (
    <AppWrapperContext.Provider key={state.key} value={value}>
      {children}
    </AppWrapperContext.Provider>
  );
};
