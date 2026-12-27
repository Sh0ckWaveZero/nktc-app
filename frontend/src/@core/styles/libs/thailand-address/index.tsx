import React, { useCallback, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  getSuggestionOptionId,
  type ThailandAddressValue,
  ThailandAddressValueHelper,
  typeaheadAddressContext,
  type TypeaheadAddressContextData,
  useAddressTypeaheadContext,
} from './context';
import { DataSourceItem, useThailandAddressDataSource } from './use-thailand-addr';

const fieldMap: {
  [key in keyof ThailandAddressValue]: 'd' | 's' | 'p' | 'po';
} = {
  district: 'd',
  province: 'p',
  postalCode: 'po',
  subdistrict: 's',
};

type SuggestionPanelPropTypes = {
  listId: string;
  ds: DataSourceItem[];
  shouldVisible: boolean;
  onDataSourceItemSelected?: (ds: ThailandAddressValue) => void;
  containerProps?: React.HTMLAttributes<HTMLUListElement> & {
    ref?: React.Ref<HTMLUListElement>;
  };
  optionItemProps?: React.LiHTMLAttributes<HTMLLIElement> & {
    ref?: React.Ref<HTMLLIElement>;
  };
  highlightedItemIndex?: number;
  onOptionMouseEnter?: (i: number) => void;
};
const SuggestionPanel = ({
  listId,
  ds,
  shouldVisible,
  onDataSourceItemSelected,
  containerProps,
  optionItemProps,
  highlightedItemIndex,
  onOptionMouseEnter,
}: SuggestionPanelPropTypes) => {
  const onClick = (i: number) => (evt: React.MouseEvent) => {
    evt.stopPropagation();
    onDataSourceItemSelected?.(ThailandAddressValueHelper.fromDataSourceItem(ds[i]));
  };
  const onOptionMouseEnterCallback = (i: number) => () => {
    onOptionMouseEnter?.(i);
  };
  if (!shouldVisible) {
    return null;
  }
  if (ds.length === 0) {
    return null;
  }
  return (
    <ul aria-label='รายการที่อยู่ที่แนะนำ' {...containerProps} id={listId} role='listbox'>
      {ds.map((d, i) => {
        return (
          <li
            {...optionItemProps}
            id={getSuggestionOptionId(listId, i)}
            role='option'
            aria-selected={highlightedItemIndex === i}
            className={`${highlightedItemIndex === i ? 'highlighted ' : ''}${optionItemProps?.className || ''}`}
            onMouseDown={onClick(i)}
            onMouseEnter={onOptionMouseEnterCallback(i)}
            key={d.po + '_' + i}
          >{`${d.s} ${d.d} ${d.p} ${d.po}`}</li>
        );
      })}
    </ul>
  );
};

type AddressInputComponentProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  fieldName: keyof ThailandAddressValue;
  containerProps?: React.HTMLAttributes<HTMLDivElement> & {
    ref?: React.Ref<HTMLDivElement>;
  };
};

const AddressInputComponent = ({ fieldName, containerProps, ...inputProps }: AddressInputComponentProps) => {
  const {
    value,
    searchByField,
    onInputFieldChange,
    setSuggestions,
    suggestions,
    shouldDisplaySuggestion,
    setShouldDisplaySuggestion,
    suggestionListId,
    setSuggestionContainerElem,
    setHighlightedItemIndex,
    highlightedItemIndex,
    onValueChange,
  } = useAddressTypeaheadContext();

  const onInputChange = useCallback(
    (evt: React.ChangeEvent<HTMLInputElement>) => {
      onInputFieldChange(fieldName, evt.currentTarget.value);
      if (!evt.currentTarget.value) {
        setSuggestions([]);
        return;
      }
      setSuggestions(searchByField(fieldMap[fieldName], evt.currentTarget.value));
      setHighlightedItemIndex(-1);
    },
    [fieldName, onInputFieldChange, searchByField, setSuggestions, setHighlightedItemIndex],
  );

  // All four address inputs share one suggestion list, which is rendered under the focused input.
  const [ownsSuggestions, setOwnsSuggestions] = useState(false);
  const suggestPanelContainerRef = useRef<HTMLDivElement>(null);

  const onKeydown = useCallback(
    (evt: React.KeyboardEvent) => {
      if (evt.nativeEvent.isComposing || evt.keyCode === 229) return;

      if (evt.key === 'Escape') {
        return setShouldDisplaySuggestion(false);
      } else if (evt.key === 'ArrowUp') {
        return setHighlightedItemIndex(highlightedItemIndex > 0 ? highlightedItemIndex - 1 : 0);
      } else if (evt.key === 'ArrowDown') {
        return setHighlightedItemIndex(
          highlightedItemIndex < suggestions.length - 1 ? highlightedItemIndex + 1 : suggestions.length - 1,
        );
      } else if (evt.key === 'Enter') {
        const suggestion = suggestions[highlightedItemIndex];
        if (suggestion) {
          onValueChange?.(ThailandAddressValueHelper.fromDataSourceItem(suggestion));
        }
        return setShouldDisplaySuggestion(false);
      }
    },
    [setShouldDisplaySuggestion, setHighlightedItemIndex, highlightedItemIndex, suggestions, onValueChange],
  );

  const onBlur = useCallback(() => {
    setOwnsSuggestions(false);
    setShouldDisplaySuggestion(false);
  }, [setShouldDisplaySuggestion]);

  const onFocus = useCallback(() => {
    setOwnsSuggestions(true);
    setShouldDisplaySuggestion(true);
    setSuggestionContainerElem(suggestPanelContainerRef.current);
  }, [setShouldDisplaySuggestion, setSuggestionContainerElem]);

  const isExpanded = ownsSuggestions && shouldDisplaySuggestion && suggestions.length > 0;
  const hasHighlightedOption = isExpanded && highlightedItemIndex >= 0 && highlightedItemIndex < suggestions.length;

  return (
    <div {...containerProps}>
      <input
        {...inputProps}
        role='combobox'
        aria-autocomplete='list'
        aria-expanded={isExpanded}
        aria-controls={isExpanded ? suggestionListId : undefined}
        aria-activedescendant={
          hasHighlightedOption ? getSuggestionOptionId(suggestionListId, highlightedItemIndex) : undefined
        }
        onBlur={onBlur}
        onFocus={onFocus}
        onChange={onInputChange}
        value={value[fieldName]}
        onKeyDown={onKeydown}
        className={inputProps.className}
      />
      <div ref={suggestPanelContainerRef} />
    </div>
  );
};

export type ThailandAddressTypeaheadPropTypes = {
  value?: ThailandAddressValue;
  onValueChange?: (nextVal: ThailandAddressValue) => void;
  children: React.ReactNode;

  /**
   * custom dataSource will replace the default dataSource
   * @see DataSourceItem to provide a right format
   */
  dataSource?: DataSourceItem[];
};

export const ThailandAddressTypeahead = ({
  children,
  value,
  onValueChange,
  dataSource,
}: ThailandAddressTypeaheadPropTypes) => {
  const suggestionListId = useId();
  const [suggestions, setSuggestions] = useState<DataSourceItem[]>([]);
  const { searchByField } = useThailandAddressDataSource(dataSource);
  const [suggestionContainerElem, setSuggestionContainerElem] = useState<Element | null>(null);
  const [shouldDisplaySuggestion, setShouldDisplaySuggestion] = useState(false);
  const [highlightedItemIndex, setHighlightedItemIndex] = useState(0);

  const onInputFieldChange = useCallback(
    (fieldName: keyof ThailandAddressValue, inputValue: string) => {
      const nextVal = value ? { ...value } : ThailandAddressValueHelper.empty();
      nextVal[fieldName] = inputValue;
      onValueChange?.(nextVal);
    },
    [value, onValueChange],
  );

  const contextData = useMemo<TypeaheadAddressContextData>(() => {
    return {
      value: value || {
        district: '',
        postalCode: '',
        province: '',
        subdistrict: '',
      },
      searchByField,
      onInputFieldChange,
      onValueChange,
      suggestionListId,
      suggestionContainerElem,
      setSuggestionContainerElem,
      suggestions,
      setSuggestions,
      shouldDisplaySuggestion,
      setShouldDisplaySuggestion,
      highlightedItemIndex,
      setHighlightedItemIndex,
    };
  }, [
    value,
    searchByField,
    onInputFieldChange,
    onValueChange,
    suggestionListId,
    suggestionContainerElem,
    suggestions,
    shouldDisplaySuggestion,
    highlightedItemIndex,
  ]);

  return <typeaheadAddressContext.Provider value={contextData}>{children}</typeaheadAddressContext.Provider>;
};

export type DefaultSuggestionPanelPropTypes = {
  containerProps?: SuggestionPanelPropTypes['containerProps'];
  optionItemProps?: SuggestionPanelPropTypes['optionItemProps'];
};
const DefaultSuggestionPanel = ({ containerProps, optionItemProps }: DefaultSuggestionPanelPropTypes) => {
  const {
    suggestionListId,
    suggestionContainerElem,
    suggestions,
    shouldDisplaySuggestion,
    onValueChange,
    highlightedItemIndex,
    setHighlightedItemIndex,
  } = useAddressTypeaheadContext();

  if (!suggestionContainerElem) {
    return null;
  }
  return createPortal(
    <SuggestionPanel
      listId={suggestionListId}
      ds={suggestions}
      shouldVisible={shouldDisplaySuggestion}
      onDataSourceItemSelected={onValueChange}
      containerProps={containerProps}
      optionItemProps={optionItemProps}
      highlightedItemIndex={highlightedItemIndex}
      onOptionMouseEnter={setHighlightedItemIndex}
    />,
    suggestionContainerElem,
  );
};

type CustomSuggestionPanelPropTypes = {
  children: (
    ds: ThailandAddressValue[],
    shouldVisible: boolean,
    onSuggestionSelected: (nextVal: ThailandAddressValue) => void,
  ) => React.ReactNode;
};
export const CustomSuggestionPanel = ({ children }: CustomSuggestionPanelPropTypes) => {
  const { suggestionContainerElem, suggestions, shouldDisplaySuggestion, onValueChange } = useAddressTypeaheadContext();

  const onSuggestionSelected = useCallback(
    (nextVal: ThailandAddressValue) => {
      onValueChange?.(nextVal);
    },
    [onValueChange],
  );

  const ds = useMemo(() => {
    return suggestions.map(ThailandAddressValueHelper.fromDataSourceItem);
  }, [suggestions]);

  if (!suggestionContainerElem) {
    return null;
  }

  return createPortal(<>{children(ds, shouldDisplaySuggestion, onSuggestionSelected)}</>, suggestionContainerElem);
};

type BoundInputProps = Omit<AddressInputComponentProps, 'fieldName'>;

export const SubdistrictInput = (props: BoundInputProps) => (
  <AddressInputComponent fieldName='subdistrict' {...props} />
);
SubdistrictInput.displayName = 'subdistrictInputField';

export const ProvinceInput = (props: BoundInputProps) => <AddressInputComponent fieldName='province' {...props} />;
ProvinceInput.displayName = 'provinceInputField';

export const DistrictInput = (props: BoundInputProps) => <AddressInputComponent fieldName='district' {...props} />;
DistrictInput.displayName = 'districtInputField';

export const PostalCodeInput = (props: BoundInputProps) => <AddressInputComponent fieldName='postalCode' {...props} />;
PostalCodeInput.displayName = 'postalCodeInputField';
export const Suggestion = DefaultSuggestionPanel;
export const CustomSuggestion = CustomSuggestionPanel;

ThailandAddressTypeahead.SubdistrictInput = SubdistrictInput;
ThailandAddressTypeahead.DistrictInput = DistrictInput;
ThailandAddressTypeahead.ProvinceInput = ProvinceInput;
ThailandAddressTypeahead.PostalCodeInput = PostalCodeInput;
ThailandAddressTypeahead.SubdistrictInput = SubdistrictInput;

ThailandAddressTypeahead.Suggestion = DefaultSuggestionPanel as any;
ThailandAddressTypeahead.CustomSuggestion = CustomSuggestionPanel;

export { type ThailandAddressValue, ThailandAddressValueHelper };
