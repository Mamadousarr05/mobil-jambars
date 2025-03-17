export interface PredictionModel {
    predictions: Prediction[]
  }

  export interface Prediction {
    ds: string
    yhat: number
    yhat_lower: number
    yhat_upper: number
  }
